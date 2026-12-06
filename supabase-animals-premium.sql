BEGIN;
CREATE TABLE IF NOT EXISTS public.sunpoints_animals_premium (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
ALTER TABLE public.sunpoints_animals_premium ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sunpoints_animals_premium FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.animals_premium_status()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
DECLARE u uuid:=auth.uid(); exp timestamptz;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 SELECT expires_at INTO exp FROM public.sunpoints_animals_premium WHERE user_id=u;
 RETURN jsonb_build_object('expires_at',exp,'server_now',now(),'active',coalesce(exp>now(),false));
END $$;
CREATE OR REPLACE FUNCTION public.animals_purchase(p_reward_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE u uuid:=auth.uid(); b bigint; price bigint; exp timestamptz; t timestamptz; project constant text:='charity-for-animals';
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF p_reward_id IS NULL OR length(p_reward_id)>150 THEN RETURN jsonb_build_object('status','unavailable'); END IF;
 INSERT INTO public.sunpoints_balances(user_id,project_id,balance) VALUES(u,project,0) ON CONFLICT DO NOTHING;
 SELECT balance INTO b FROM public.sunpoints_balances WHERE user_id=u AND project_id=project FOR UPDATE;
 t:=clock_timestamp();
 SELECT expires_at INTO exp FROM public.sunpoints_animals_premium WHERE user_id=u;
 IF p_reward_id='premium:8h' THEN
   IF exp>t THEN RETURN jsonb_build_object('status','owned','balance',b,'expires_at',exp,'server_now',t); END IF;
   price:=777;
 ELSE
   IF p_reward_id NOT LIKE 'theme:%' AND p_reward_id NOT LIKE 'section:%' THEN RETURN jsonb_build_object('status','unavailable'); END IF;
   SELECT cost INTO price FROM public.sunpoints_reward_catalog WHERE project_id=project AND reward_id=p_reward_id AND active;
   IF NOT FOUND THEN RETURN jsonb_build_object('status','unavailable'); END IF;
   IF EXISTS(SELECT 1 FROM public.sunpoints_unlocks WHERE user_id=u AND project_id=project AND reward_id=p_reward_id) THEN
     RETURN jsonb_build_object('status','owned','balance',b,'expires_at',exp,'server_now',t);
   END IF;
   IF exp>t THEN price:=round(price::numeric*0.85)::bigint; END IF;
 END IF;
 IF b<price THEN RETURN jsonb_build_object('status','funds','balance',b,'cost',price); END IF;
 b:=public.change_sunpoints(u,project,-price,'Animals purchase: '||p_reward_id);
 IF p_reward_id='premium:8h' THEN
   exp:=t+interval '8 hours';
   INSERT INTO public.sunpoints_animals_premium(user_id,expires_at) VALUES(u,exp)
   ON CONFLICT(user_id) DO UPDATE SET expires_at=EXCLUDED.expires_at;
 ELSE
   INSERT INTO public.sunpoints_unlocks(user_id,project_id,reward_id,cost) VALUES(u,project,p_reward_id,price);
 END IF;
 RETURN jsonb_build_object('status','ok','balance',b,'cost',price,'expires_at',exp,'server_now',t);
END $$;
REVOKE ALL ON FUNCTION public.animals_premium_status() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.animals_purchase(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.animals_premium_status() TO authenticated;
GRANT EXECUTE ON FUNCTION public.animals_purchase(text) TO authenticated;
CREATE OR REPLACE FUNCTION public.unlock_sunpoints_reward(p_project_id text, p_reward_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 v_user_id uuid := auth.uid();
 v_cost bigint;
 v_balance bigint;
BEGIN
 IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF p_project_id='charity-for-animals' THEN RETURN public.animals_purchase(p_reward_id); END IF;
 SELECT cost INTO v_cost FROM public.sunpoints_reward_catalog
 WHERE project_id=p_project_id AND reward_id=p_reward_id AND active;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','unavailable'); END IF;
 INSERT INTO public.sunpoints_balances(user_id,project_id,balance)
 VALUES(v_user_id,p_project_id,0) ON CONFLICT(user_id,project_id) DO NOTHING;
 SELECT balance INTO v_balance FROM public.sunpoints_balances
 WHERE user_id=v_user_id AND project_id=p_project_id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.sunpoints_unlocks WHERE user_id=v_user_id AND project_id=p_project_id AND reward_id=p_reward_id) THEN
 RETURN jsonb_build_object('status','owned','balance',v_balance);
 END IF;
 IF v_balance<v_cost THEN RETURN jsonb_build_object('status','funds','balance',v_balance); END IF;
 v_balance:=public.change_sunpoints(v_user_id,p_project_id,-v_cost,'Unlock: '||p_reward_id);
 INSERT INTO public.sunpoints_unlocks(user_id,project_id,reward_id,cost) VALUES(v_user_id,p_project_id,p_reward_id,v_cost);
 RETURN jsonb_build_object('status','ok','balance',v_balance);
END;
$function$
;
COMMIT;
