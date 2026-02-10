-- Migration: Demo-Bestellungen fuer 3 Wochen (11.02. - 28.02.2026)
-- Diese Migration muss nach den Basismigrationen laufen
-- Hinweis: In Produktion sollten Demo-Daten uebersprungen werden

-- Demo Orders mit festen IDs ab 100 um Konflikte zu vermeiden
-- Woche 1: Di 11.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (100, 'internal', 6, 'Standortleitung JHG', '2026-02-11', '07:00', 132, 'confirmed');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (100, 1, 'Sachertorte', 2, 45);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (100, 7, 'Buchteln', 12, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (101, 'internal', 7, 'Manuel', '2026-02-11', '08:00', 76, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (101, 2, 'Schwarzwaelder Kirschtorte', 1, 48);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (101, 7, 'Buchteln', 8, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (102, 'internal', 8, 'Karin', '2026-02-11', '09:00', 21, 'completed');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (102, 7, 'Buchteln', 6, 3.5);

-- Woche 1: Do 13.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (103, 'internal', 6, 'Standortleitung SMG', '2026-02-13', '07:30', 136.5, 'confirmed');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (103, 3, 'Erdbeer-Sahne-Torte', 2, 42);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (103, 7, 'Buchteln', 15, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (104, 'internal', 7, 'Charly', '2026-02-13', '08:30', 40, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (104, 4, 'Apfelstrudel-Torte', 1, 40);

-- Woche 1: Fr 14.02 (Valentinstag)
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (105, 'internal', 6, 'Julia', '2026-02-14', '06:30', 238, 'confirmed');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (105, 3, 'Erdbeer-Sahne-Torte', 4, 42);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (105, 7, 'Buchteln', 20, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (106, 'internal', 7, 'Dilawar', '2026-02-14', '07:00', 223, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (106, 1, 'Sachertorte', 3, 45);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (106, 5, 'Nuss-Nougat-Torte', 2, 44);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (107, 'internal', 6, 'Standortleitung JHG', '2026-02-14', '08:00', 76, 'completed');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (107, 6, 'Zitronentorte', 2, 38);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (108, 'internal', 8, 'Moriz', '2026-02-14', '09:30', 35, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (108, 7, 'Buchteln', 10, 3.5);

-- Woche 2: Mo 17.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (109, 'internal', 6, 'Standortleitung SMG', '2026-02-17', '07:00', 132, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (109, 1, 'Sachertorte', 2, 45);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (109, 7, 'Buchteln', 12, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (110, 'internal', 7, 'Karin', '2026-02-17', '08:00', 96, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (110, 2, 'Schwarzwaelder Kirschtorte', 2, 48);

-- Woche 2: Mi 19.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (111, 'internal', 6, 'Manuel', '2026-02-19', '07:00', 143, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (111, 4, 'Apfelstrudel-Torte', 2, 40);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (111, 7, 'Buchteln', 18, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (112, 'internal', 7, 'Charly', '2026-02-19', '07:30', 44, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (112, 5, 'Nuss-Nougat-Torte', 1, 44);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (113, 'internal', 8, 'Standortleitung JHG', '2026-02-19', '09:00', 28, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (113, 7, 'Buchteln', 8, 3.5);

-- Woche 2: Fr 21.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (114, 'internal', 6, 'Julia', '2026-02-21', '06:30', 202, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (114, 3, 'Erdbeer-Sahne-Torte', 3, 42);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (114, 6, 'Zitronentorte', 2, 38);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (115, 'internal', 7, 'Dilawar', '2026-02-21', '08:00', 139, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (115, 1, 'Sachertorte', 2, 45);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (115, 7, 'Buchteln', 14, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (116, 'internal', 8, 'Moriz', '2026-02-21', '09:00', 21, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (116, 7, 'Buchteln', 6, 3.5);

-- Woche 3: Di 25.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (117, 'internal', 6, 'Standortleitung SMG', '2026-02-25', '07:00', 152, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (117, 2, 'Schwarzwaelder Kirschtorte', 2, 48);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (117, 7, 'Buchteln', 16, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (118, 'internal', 7, 'Karin', '2026-02-25', '08:00', 120, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (118, 4, 'Apfelstrudel-Torte', 3, 40);

-- Woche 3: Do 27.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (119, 'internal', 6, 'Manuel', '2026-02-27', '07:00', 158, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (119, 5, 'Nuss-Nougat-Torte', 2, 44);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (119, 7, 'Buchteln', 20, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (120, 'internal', 7, 'Charly', '2026-02-27', '08:30', 76, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (120, 6, 'Zitronentorte', 2, 38);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (121, 'internal', 8, 'Julia', '2026-02-27', '09:00', 73, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (121, 1, 'Sachertorte', 1, 45);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (121, 7, 'Buchteln', 8, 3.5);

-- Woche 3: Fr 28.02
INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (122, 'internal', 6, 'Standortleitung JHG', '2026-02-28', '06:30', 252, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (122, 3, 'Erdbeer-Sahne-Torte', 4, 42);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (122, 7, 'Buchteln', 24, 3.5);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (123, 'internal', 7, 'Dilawar', '2026-02-28', '07:30', 96, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (123, 2, 'Schwarzwaelder Kirschtorte', 2, 48);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (124, 'internal', 6, 'Moriz', '2026-02-28', '08:00', 124, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (124, 4, 'Apfelstrudel-Torte', 2, 40);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (124, 5, 'Nuss-Nougat-Torte', 1, 44);

INSERT INTO orders (id, order_type, location_id, orderer_name, delivery_date, delivery_time, total_price, status)
VALUES (125, 'internal', 8, 'Standortleitung SMG', '2026-02-28', '09:30', 80, 'pending');
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (125, 7, 'Buchteln', 12, 3.5);
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (125, 6, 'Zitronentorte', 1, 38);
