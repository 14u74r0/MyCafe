-- ============================================
-- Schema: Coordinador de Salón (TP Final)
-- Ejecutar en Supabase SQL Editor
-- ============================================

create table mesas (
  id serial primary key,
  numero int not null,
  capacidad int not null,
  estado text default 'libre', -- libre | ocupada
  mozo_asignado text
);

create table pedidos (
  id serial primary key,
  mesa_id int references mesas(id),
  item text not null,
  cantidad int default 1,
  estado text default 'pendiente', -- pendiente | en_preparacion | listo | entregado
  timestamp_pedido timestamptz default now(),
  timestamp_entrega timestamptz
);

create table alertas (
  id serial primary key,
  pedido_id int references pedidos(id),
  mensaje text not null,
  creado_at timestamptz default now()
);

-- ============================================
-- Datos de prueba
-- ============================================

insert into mesas (numero, capacidad, estado, mozo_asignado) values
(1, 2, 'ocupada', 'Lautaro'),
(2, 4, 'ocupada', 'Lautaro'),
(3, 2, 'libre', null),
(4, 6, 'ocupada', 'Sofia'),
(5, 4, 'libre', null),
(6, 2, 'ocupada', 'Sofia');

insert into pedidos (mesa_id, item, cantidad, estado, timestamp_pedido) values
(1, 'Café con leche', 2, 'entregado', now() - interval '40 minutes'),
(1, 'Medialunas', 4, 'pendiente', now() - interval '35 minutes'),
(2, 'Tostado', 1, 'en_preparacion', now() - interval '10 minutes'),
(4, 'Submarino', 3, 'pendiente', now() - interval '28 minutes'),
(4, 'Tarta', 2, 'en_preparacion', now() - interval '5 minutes'),
(6, 'Cortado', 2, 'pendiente', now() - interval '3 minutes');

-- ============================================
-- Verificación
-- ============================================

select p.id, m.numero as mesa, p.item, p.estado,
       extract(minute from now() - p.timestamp_pedido) as minutos_esperando
from pedidos p
join mesas m on m.id = p.mesa_id
order by minutos_esperando desc;
