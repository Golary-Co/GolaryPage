-- =====================================================================
-- Golary · Datos iniciales (inventario real)
-- Correr DESPUÉS de schema.sql, una sola vez: Supabase > SQL Editor > Run
-- Mismos 14 productos que hoy viven en src/lib/products.ts.
-- =====================================================================

insert into products
  (sku, slug, nombre, referencia, categoria, descripcion, uso_sugerido, edad_sugerida, precio_unidad, precio_mayor, cost, stock, min_stock, disponible_bajo_pedido)
values
  ('GOL-FUT-001', 'balon-de-futbol-numero-3-striker', 'Balón de Fútbol Número 3 - Striker', 'Striker', 'futbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra y arena', '4 - 7 años', 60000, 55000, 25200, 100, 10, false),

  ('GOL-FUT-002', 'balon-de-futbol-numero-4-striker', 'Balón de Fútbol Número 4 - Striker', 'Striker', 'futbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra y arena', '8 - 12 años', 64000, 60000, 26900, 100, 10, false),

  ('GOL-FUT-003', 'balon-de-futbol-numero-5-striker', 'Balón de Fútbol Número 5 - Striker', 'Striker', 'futbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra y arena', '13 años en adelante', 65000, 61000, 27300, 100, 10, false),

  ('GOL-MIC-004', 'balon-de-microfutbol-60-62-striker', 'Balón de Microfútbol 60/62 - Striker', 'Striker', 'microfutbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra, arena y cemento', '13 años en adelante', 65000, 61000, 27300, 100, 10, false),

  ('GOL-FUT-005', 'balon-de-futsal-striker', 'Balón de Futsal - Striker', 'Striker', 'futsal',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra, arena y cemento', '13 años en adelante', 65000, 61000, 27300, 100, 10, false),

  ('GOL-FUT-006', 'balon-de-futbol-numero-3-endurence', 'Balón de Fútbol Número 3 - Endurence', 'Endurence', 'futbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra y arena', '4 - 7 años', 60000, 55000, 25200, 0, 10, false),

  ('GOL-FUT-007', 'balon-de-futbol-numero-4-endurence', 'Balón de Fútbol Número 4 - Endurence', 'Endurence', 'futbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra y arena', '8 - 12 años', 64000, 60000, 26900, 0, 10, false),

  ('GOL-FUT-008', 'balon-de-futbol-numero-5-endurence', 'Balón de Fútbol Número 5 - Endurence', 'Endurence', 'futbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra y arena', '13 años en adelante', 65000, 61000, 27300, 0, 10, false),

  ('GOL-MIC-009', 'balon-de-microfutbol-60-62-endurence', 'Balón de Microfútbol 60/62 - Endurence', 'Endurence', 'microfutbol',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra, arena y cemento', '13 años en adelante', 65000, 61000, 27300, 0, 10, false),

  ('GOL-FUT-010', 'balon-de-futsal-endurence', 'Balón de Futsal - Endurence', 'Endurence', 'futsal',
   'Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.',
   'Todo terreno: grama natural, sintética, tierra, arena y cemento', '13 años en adelante', 65000, 61000, 27300, 0, 10, false),

  ('GOL-FUT-011', 'balon-de-futbol-numero-5-ultra-pro-max', 'Balón de Fútbol Número 5 - Ultra Pro Max', 'Ultra Pro Max', 'futbol',
   'Balón de alta competencia para torneos de alto nivel de juego, construcción interna de 5 capas reforzadas para mayor suavidad y transferencia de impacto, especificaciones FIFA.',
   'Grama natural y grama sintética', '13 años en adelante', 95000, 84000, 39900, 0, 10, false),

  ('GOL-IMP-012', 'pitos-de-arbitraje-fox-canadiense', 'Pitos de Arbitraje Fox Canadiense', 'Pear con cordón 90 dB', 'importados',
   'Pito profesional marca Fox canadiense importado, referencia Pear con cordón incluido y potencia sonora de 90 dB.',
   'Indoor / Outdoor', 'Todas las edades', 24000, 22500, 10100, 0, 10, false),

  ('GOL-VOL-013', 'malla-de-voleibol-profesional', 'Malla de Voleibol Profesional', 'Calibre 5mm Guaya Acero', 'voleibol',
   'Medidas: 9 metros de largo por 1 metro de alto, cuadros de 10 x 10 cm y calibre de 5 mm. Guaya superior en acero de alta resistencia y 4 bordes reforzados con lona de alta calidad para mayor durabilidad.',
   'Indoor / Outdoor', 'Todas las edades', 190000, 175000, 79800, 0, 10, false),

  ('GOL-ACC-014', 'set-de-bandas-elasticas', 'Set de Bandas Elásticas', 'Set x 5 resistencias', 'accesorios',
   'Set completo por 5 bandas elásticas de diferentes niveles de resistencia para entrenamiento funcional y rehabilitación.',
   'Indoor / Outdoor', 'Todas las edades', 35000, 33000, 14700, 0, 10, false)

on conflict (sku) do nothing;
