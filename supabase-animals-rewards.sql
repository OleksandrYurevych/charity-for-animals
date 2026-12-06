-- Charity for Animals permanent rewards; Premium requires a separate timed entitlement RPC.
-- Base prices only. Discounted purchases must be calculated on the server.
BEGIN;
INSERT INTO public.sunpoints_reward_catalog (project_id,reward_id,cost,active) VALUES
('charity-for-animals','theme:Emerald',1000,true),
('charity-for-animals','theme:Diamond',1000,true),
('charity-for-animals','theme:Ruby',1000,true),
('charity-for-animals','theme:Amber',1000,true),
('charity-for-animals','theme:Paraiba',1000,true),
('charity-for-animals','theme:Pink Sapphire',1000,true),
('charity-for-animals','theme:Blue Sapphire',1000,true),
('charity-for-animals','theme:Amethyst',1000,true),
('charity-for-animals','theme:Alexandrite',1000,true),
('charity-for-animals','theme:Tanzanite',1000,true),
('charity-for-animals','theme:Aquamarine',1000,true),
('charity-for-animals','theme:Citrine',1000,true),
('charity-for-animals','theme:Garnet',1000,true),
('charity-for-animals','theme:Peridot',1000,true),
('charity-for-animals','theme:Morganite',1000,true),
('charity-for-animals','theme:Black Diamond',1000,true),
('charity-for-animals','theme:Fire Opal',1000,true),
('charity-for-animals','theme:Moonstone',1000,true),
('charity-for-animals','theme:Kunzite',1000,true),
('charity-for-animals','theme:Red Spinel',1000,true),
('charity-for-animals','theme:Imperial Topaz',1000,true),
('charity-for-animals','section:Microorganisms',5000,true),
('charity-for-animals','section:Plants',5000,true),
('charity-for-animals','section:Fungi',5000,true),
('charity-for-animals','section:Ecosystems',5000,true)
ON CONFLICT (project_id,reward_id) DO NOTHING;
COMMIT;
