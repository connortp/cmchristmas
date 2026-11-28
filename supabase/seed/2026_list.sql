-- Imported from Google Doc "M&C Christmas List 2026" on 2026-11-28
with data(sort_order, section, title, details, price_text, price_cents, quantity, url) as (values
 (10,'both','Kanto Stoneware Dinner Plates','West Elm, in white','$56',5600,1,'https://www.westelm.com/search/results.html?words=kanto%20stoneware%20dinnerware'),
 (11,'both','Kanto Stoneware Salad Plates','West Elm, in white','$64',6400,1,'https://www.westelm.com/search/results.html?words=kanto%20stoneware%20dinnerware'),
 (12,'both','Kanto Stoneware Pasta Bowls','West Elm, in white','$64',6400,1,'https://www.westelm.com/search/results.html?words=kanto%20stoneware%20dinnerware'),
 (20,'both','Fortessa Arezzo Flatware','Working on expanding our collection. $68 for 1 set or $240 for a 4-set, so claim as many sets as you''re getting.','$68 / set',6800,4,'https://www.amazon.com/dp/B00TOUPDDG'),
 (30,'both','Car wash gift card','Splash, ideally',null,null,1,null),
 (40,'both','Lulu & Georgia Checkerboard Bath Mat','In umber, standard size. Ideally 2. On sale.','$44 each',4400,2,'https://www.luluandgeorgia.com/products/checkerboard-bath-mat-by-sarah-sherman-sameul?variant=40375873962083'),
 (50,'both','Salad spinner',null,null,null,1,null),
 (110,'madeline','Maldon salt',null,'$7–10',700,1,null),
 (120,'madeline','3Leaf Tea Matcha','Regular or blueberry in the largest size; any funky flavors in a sample size','$8–22',800,1,'https://threeleaftea.com'),
 (130,'madeline','Harney & Sons London Fog tea sachets',null,'$17',1700,1,null),
 (140,'madeline','King Arthur Sparkling Sugar',null,'$13',1300,1,'https://shop.kingarthurbaking.com/items/sparkling-sugar'),
 (150,'madeline','F1 merch','Lando, McLaren, or any cool general F1 stuff',null,null,1,null),
 (160,'madeline','Yankees hat',null,null,null,1,null),
 (170,'madeline','Lululemon quarter-length socks','Size M',null,null,1,null),
 (180,'madeline','Silicone art mat','To paint and craft on',null,null,1,null),
 (190,'madeline','Watercolor brushes','Varied sizes',null,null,1,null),
 (200,'madeline','Glow Nail & Spa gift card','In Darien',null,null,1,null),
 (210,'madeline','Aroma Spa gift card','In Wilton',null,null,1,null),
 (220,'madeline','Vinyl: Sabrina Carpenter, Man''s Best Friend','Or any vinyl record that makes you think of me','$33',3300,1,null),
 (230,'madeline','Vinyl: Best of Bob Marley','Or any vinyl record that makes you think of me','$30',3000,1,null),
 (310,'connor','dbrand Killswitch case for Switch 2','Travel bundle (on sale). The Essential bundle is also good and cheaper.','$69.85 (was $99.95)',6985,1,'https://dbrand.com/shop/killswitch/nintendo-switch-2-cases?design=ns2-retro-cm&kit=essential#buy'),
 (320,'connor','Peak Design Mobile Tripod','Black. Currently on sale.','$63.80 (was $79.95)',6380,1,'https://www.peakdesign.com/products/mobile-tripod?Color=Black'),
 (330,'connor','Delta Air Lines gift card',null,null,null,1,null),
 (340,'connor','Morgenstern''s Finest Ice Cream: A Cookbook',null,'$40',4000,1,'https://www.morgensternsnyc.com/products/morgensterns-finest-ice-cream-a-cookbook?variant=46100978106625'),
 (350,'connor','PULSE Elite wireless headset (PS5)','Midnight Black. On sale.','$109 (was $149)',10900,1,'https://direct.playstation.com/en-us/buy-accessories/pulse-elite-wireless-headset-midnight-black-ps5'),
 (360,'connor','Anker Universal Charger',null,'$60',6000,1,'https://www.amazon.com/dp/B0GS5M96KD'),
 (370,'connor','KODAK Charmera keychain digital camera',null,'$30',3000,1,'https://www.amazon.com/dp/B0FKBDT8FR'),
 (380,'connor','IKEA VARMBLIXT lamp','LED table/wall lamp, orange glass','$90',9000,1,'https://www.ikea.com/us/en/p/varmblixt-led-table-wall-lamp-orange-glass-round-90525150/')
), ins as (
  insert into public.items (sort_order, section, title, details, price_text, price_cents, quantity)
  select sort_order, section, title, details, price_text, price_cents, quantity from data
  returning id, sort_order
)
insert into public.item_links (item_id, url)
select ins.id, data.url from ins join data using (sort_order) where data.url is not null;
