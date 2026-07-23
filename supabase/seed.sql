-- Mock data for modern storefront V2

insert into public.products (name, slug, description, price, image_paths, featured, active) values
('Ergonomic Office Chair', 'ergonomic-office-chair', 'A comfortable ergonomic chair for long working hours. Features adjustable lumbar support, 3D armrests, and breathable mesh back.', 5500, '{}', true, true),
('Mechanical Keyboard', 'mechanical-keyboard', 'Tenkeyless mechanical keyboard with Cherry MX Brown switches. RGB backlighting and durable PBT keycaps.', 2800, '{}', true, true),
('Wireless Noise-Cancelling Headphones', 'wireless-headphones', 'Over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear microphone.', 4200, '{}', true, true),
('Ultra-Wide Monitor', 'ultra-wide-monitor', '34-inch ultra-wide curved monitor with 144Hz refresh rate, perfect for productivity and gaming.', 12000, '{}', true, true),
('Minimalist Desk Lamp', 'minimalist-desk-lamp', 'LED desk lamp with adjustable color temperature and brightness. Sleek aluminum finish.', 1500, '{}', false, true),
('Wireless Charging Pad', 'wireless-charging-pad', '15W fast wireless charging pad compatible with Qi-enabled smartphones and earbuds.', 850, '{}', false, true),
('Laptop Stand', 'laptop-stand', 'Adjustable aluminum laptop stand for better posture and cooling.', 990, '{}', false, true),
('USB-C Hub', 'usb-c-hub', '7-in-1 USB-C hub with HDMI, SD card reader, USB 3.0 ports, and 100W PD pass-through charging.', 1250, '{}', false, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  featured = excluded.featured,
  active = excluded.active;
