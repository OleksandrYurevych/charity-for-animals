-- Seed the existing photo quiz only. Stable IDs are independent of interface language.
BEGIN;
INSERT INTO public.sunpoints_questions(project_id,question_id,correct_answer,active) VALUES
('charity-for-animals','photo:Panthera leo','Panthera leo',true),
('charity-for-animals','photo:Canis lupus','Canis lupus',true),
('charity-for-animals','photo:Loxodonta africana','Loxodonta africana',true),
('charity-for-animals','photo:Haliaeetus leucocephalus','Haliaeetus leucocephalus',true),
('charity-for-animals','photo:Carcharodon carcharias','Carcharodon carcharias',true),
('charity-for-animals','photo:Chelonia mydas','Chelonia mydas',true),
('charity-for-animals','photo:Rana temporaria','Rana temporaria',true),
('charity-for-animals','photo:Danaus plexippus','Danaus plexippus',true),
('charity-for-animals','photo:Octopus vulgaris','Octopus vulgaris',true),
('charity-for-animals','photo:Tyrannosaurus rex','Tyrannosaurus rex',true),
('charity-for-animals','photo:Triceratops horridus','Triceratops horridus',true),
('charity-for-animals','photo:Mammuthus primigenius','Mammuthus primigenius',true),
('charity-for-animals','photo:Raphus cucullatus','Raphus cucullatus',true),
('charity-for-animals','photo:Escherichia coli','Escherichia coli',true),
('charity-for-animals','photo:Amoeba proteus','Amoeba proteus',true),
('charity-for-animals','photo:Quercus robur','Quercus robur',true),
('charity-for-animals','photo:Amanita muscaria','Amanita muscaria',true),
('charity-for-animals','photo:Tropical rainforest','Tropical rainforest',true),
('charity-for-animals','photo:Coral reef','Coral reef',true),
('charity-for-animals','photo:Tundra','Tundra',true)
ON CONFLICT (project_id,question_id) DO NOTHING;
COMMIT;
