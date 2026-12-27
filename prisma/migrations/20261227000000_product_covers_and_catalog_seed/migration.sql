ALTER TABLE "products" ADD COLUMN "coverImageUrl" TEXT;

-- Seed the six initial catalogue entries so the admin can manage the existing demo products.
INSERT INTO "products" ("id","slug","type","status","priceCents","currency","difficulty","createdAt","updatedAt")
VALUES
('seed_movement_foundations','movement-foundations','CHOREOGRAPHY_BREAKDOWN','PUBLISHED',2500,'EUR','ALL_LEVELS',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('seed_commercial_flow','commercial-flow','CHOREOGRAPHY_BREAKDOWN','PUBLISHED',3500,'EUR','INTERMEDIATE',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('seed_heels_expression','heels-expression','SOLO_PRODUCTION','PUBLISHED',3000,'EUR','ADVANCED',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('seed_arms_in_motion','arms-in-motion','CHOREOGRAPHY_BREAKDOWN','PUBLISHED',2000,'EUR','ALL_LEVELS',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('seed_sensual_flow','sensual-flow','CHOREOGRAPHY_BREAKDOWN','PUBLISHED',2800,'EUR','INTERMEDIATE',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('seed_the_performer','the-performer','ONLINE_PROGRAM','PUBLISHED',4500,'EUR','ALL_LEVELS',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "product_translations" ("id","productId","locale","title","shortDescription","description")
VALUES
('seed_mf_en','seed_movement_foundations','EN','Movement Foundations','Build a confident relationship with movement.','Build a confident relationship with movement through foundations, mobility and musical awareness.'),
('seed_mf_ru','seed_movement_foundations','RU','Movement Foundations','Развивай уверенность в движении.','Развивай уверенность в движении через работу с базой, мобильностью и музыкальностью.'),
('seed_cf_en','seed_commercial_flow','EN','Commercial Flow','Explore texture, dynamics and performance.','Explore texture, dynamics and performance quality in a detailed commercial choreography breakdown.'),
('seed_cf_ru','seed_commercial_flow','RU','Commercial Flow','Исследуй текстуру, динамику и артистизм.','Исследуй текстуру, динамику и артистизм в подробном разборе коммерческой хореографии.'),
('seed_he_en','seed_heels_expression','EN','Heels Expression','Confidence and expressive movement.','A focused solo experience built around confidence, intention and expressive movement quality.'),
('seed_he_ru','seed_heels_expression','RU','Heels Expression','Уверенность и выразительность.','Индивидуальный танцевальный опыт, построенный вокруг уверенности и выразительности.'),
('seed_am_en','seed_arms_in_motion','EN','Arms in Motion','Pathways, precision and fluidity.','Discover pathways, precision and fluidity in upper-body movement.'),
('seed_am_ru','seed_arms_in_motion','RU','Arms in Motion','Траектории, точность и плавность.','Открой новые траектории, точность и плавность движений рук.'),
('seed_sf_en','seed_sensual_flow','EN','Sensual Flow','Flow, musicality and personal interpretation.','A choreography study focused on flow, musicality and personal interpretation.'),
('seed_sf_ru','seed_sensual_flow','RU','Sensual Flow','Плавность, музыкальность и интерпретация.','Изучение хореографии с фокусом на плавность, музыкальность и собственную интерпретацию.'),
('seed_tp_en','seed_the_performer','EN','The Performer','Develop technique, presence and confidence.','A structured online program to develop technique, presence and confidence over time.'),
('seed_tp_ru','seed_the_performer','RU','The Performer','Развивай технику и уверенность.','Структурированная онлайн-программа для развития техники, сценического присутствия и уверенности.')
ON CONFLICT ("productId","locale") DO NOTHING;
