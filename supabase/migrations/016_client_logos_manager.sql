-- 016_client_logos_manager.sql
-- Seed `clientLogos` on page_contents ('home') if not already populated:
-- 8 logos currently active on https://dexsdigital.com/ marquee (active = true)
-- + 45 existing local client logos ready in Admin (active = false).

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{clientLogos}',
  '[
    { "id": "bahari-outbound", "name": "Bahari Outbound & Event", "logoUrl": "/media/clients/bahari-outbound.webp", "active": true },
    { "id": "estetikos", "name": "Estetikos", "logoUrl": "/media/clients/estetikos.webp", "active": true },
    { "id": "nsi", "name": "Nadira Sejahtera Indonesia (NSI)", "logoUrl": "/media/clients/nsi.webp", "active": true },
    { "id": "ar-rohmat", "name": "Masjid Ar-Rohmat Modernhill", "logoUrl": "/media/clients/ar-rohmat.webp", "active": true, "framed": true },
    { "id": "naratama", "name": "Naratama", "logoUrl": "/media/clients/naratama.webp", "active": true },
    { "id": "mastah-properti", "name": "Mastah Properti", "logoUrl": "/media/clients/mastah-properti.webp", "active": true },
    { "id": "dahlia-group", "name": "Dahlia Group", "logoUrl": "/media/clients/dahlia-group.webp", "active": true },
    { "id": "agp", "name": "PT Alexandra Garmindo Perkasa (AGP)", "logoUrl": "/media/clients/agp.webp", "active": true },
    { "id": "saudagar-properti", "name": "PT Saudagar Property Syariah", "logoUrl": "/media/clients/saudagar-properti.webp", "active": false },
    { "id": "muco", "name": "PT Maju Usaha Kolaborasi (muco)", "logoUrl": "/media/clients/muco.webp", "active": false },
    { "id": "baja-sumber-rezeki", "name": "PT Baja Sumber Rezeki", "logoUrl": "/media/clients/baja-sumber-rezeki.webp", "active": false },
    { "id": "tasnim-garden", "name": "Tasnim Garden", "logoUrl": "/media/clients/tasnim-garden.webp", "active": false },
    { "id": "tiga-cipta-estetika", "name": "PT Tiga Cipta Estetika", "logoUrl": "/media/clients/tiga-cipta-estetika.webp", "active": false },
    { "id": "cdi-facility", "name": "CDI Facility Services", "logoUrl": "/media/clients/cdi-facility.webp", "active": false },
    { "id": "organik-inti", "name": "PT Organik Inti Indonesia", "logoUrl": "/media/clients/organik-inti.webp", "active": false },
    { "id": "punakawan", "name": "Punakawan Build", "logoUrl": "/media/clients/punakawan.webp", "active": false },
    { "id": "dinar-multi-gemilang", "name": "PT Dinar Multi Gemilang", "logoUrl": "/media/clients/dinar-multi-gemilang.webp", "active": false },
    { "id": "berkah-amanah", "name": "CV Berkah Amanah", "logoUrl": "/media/clients/berkah-amanah.webp", "active": false },
    { "id": "pawon-arep", "name": "Pawon Arep", "logoUrl": "/media/clients/pawon-arep.webp", "active": false },
    { "id": "talaga-hijau", "name": "Talaga Hijau Cianjur", "logoUrl": "/media/clients/talaga-hijau.webp", "active": false },
    { "id": "enzo-room", "name": "Enzo Room", "logoUrl": "/media/clients/enzo-room.webp", "active": false },
    { "id": "azkail", "name": "Azkail", "logoUrl": "/media/clients/azkail.webp", "active": false },
    { "id": "zona-fried-chicken", "name": "Zona Fried Chicken", "logoUrl": "/media/clients/zona-fried-chicken.webp", "active": false },
    { "id": "sa-ta-ra", "name": "Sa Ta Ra", "logoUrl": "/media/clients/sa-ta-ra.webp", "active": false },
    { "id": "saudi-rental-mobil", "name": "SRM Saudi Rental Mobil", "logoUrl": "/media/clients/saudi-rental-mobil.webp", "active": false },
    { "id": "toko-jaya", "name": "Toko Jaya", "logoUrl": "/media/clients/toko-jaya.webp", "active": false },
    { "id": "tripitory", "name": "Tripitory", "logoUrl": "/media/clients/tripitory.webp", "active": false },
    { "id": "usman-properties", "name": "Usman Properties", "logoUrl": "/media/clients/usman-properties.webp", "active": false },
    { "id": "a-natural-brand", "name": "Organic Brand Partner", "logoUrl": "/media/clients/a-natural-brand.webp", "active": false },
    { "id": "babyboo", "name": "Babyboo", "logoUrl": "/media/clients/babyboo.webp", "active": false },
    { "id": "karya-verisa", "name": "CV Karya Verisa", "logoUrl": "/media/clients/karya-verisa.webp", "active": false },
    { "id": "facilitator-competent", "name": "Facilitator to Competent", "logoUrl": "/media/clients/facilitator-competent.webp", "active": false },
    { "id": "wisuda-id", "name": "Wisuda.id", "logoUrl": "/media/clients/wisuda-id.webp", "active": false },
    { "id": "kabisa", "name": "Kabisa+", "logoUrl": "/media/clients/kabisa.webp", "active": false },
    { "id": "kafidza-hijab", "name": "Kafidza Hijab", "logoUrl": "/media/clients/kafidza-hijab.webp", "active": false },
    { "id": "kangen-water", "name": "Kangen Water (Enagic)", "logoUrl": "/media/clients/kangen-water.webp", "active": false },
    { "id": "kavling-buah-tin", "name": "Kavling Buah Tin", "logoUrl": "/media/clients/kavling-buah-tin.webp", "active": false },
    { "id": "apotek-kawi-jaya", "name": "Apotek Kawi Jaya", "logoUrl": "/media/clients/apotek-kawi-jaya.webp", "active": false },
    { "id": "konsen", "name": "Konsen", "logoUrl": "/media/clients/konsen.webp", "active": false },
    { "id": "mata-pena-news", "name": "Mata Pena News", "logoUrl": "/media/clients/mata-pena-news.webp", "active": false },
    { "id": "mg-gold", "name": "MG", "logoUrl": "/media/clients/mg-gold.webp", "active": false },
    { "id": "momo-coffee", "name": "Momo Coffee", "logoUrl": "/media/clients/momo-coffee.webp", "active": false },
    { "id": "mahad-abu-bakar", "name": "Ma''had Abu Bakar Bogor", "logoUrl": "/media/clients/mahad-abu-bakar.webp", "active": false },
    { "id": "utsman-properti", "name": "Utsman Properti Indonesia", "logoUrl": "/media/clients/utsman-properti.webp", "active": false },
    { "id": "roti-datoek", "name": "Roti Datoek", "logoUrl": "/media/clients/roti-datoek.webp", "active": false },
    { "id": "al-muchtar-cimande", "name": "Yayasan Al-Muchtar Cimande", "logoUrl": "/media/clients/al-muchtar-cimande.webp", "active": false },
    { "id": "karamiharjo", "name": "Karamiharjo", "logoUrl": "/media/clients/karamiharjo.webp", "active": false },
    { "id": "be-lemonade", "name": "Be Lemonade", "logoUrl": "/media/clients/be-lemonade.webp", "active": false },
    { "id": "ernoth-screenprinting", "name": "Ernoth Screenprinting", "logoUrl": "/media/clients/ernoth-screenprinting.webp", "active": false },
    { "id": "kampoeng-salaf", "name": "Kampoeng Salaf", "logoUrl": "/media/clients/kampoeng-salaf.webp", "active": false },
    { "id": "nazhif", "name": "Nazhif", "logoUrl": "/media/clients/nazhif.webp", "active": false },
    { "id": "miniatur-madinah", "name": "Miniatur Madinah Al-Amien", "logoUrl": "/media/clients/miniatur-madinah.webp", "active": false },
    { "id": "oh-my-chicken", "name": "OMC! Oh My Chicken!", "logoUrl": "/media/clients/oh-my-chicken.webp", "active": false }
  ]'::jsonb,
  true
)
WHERE slug = 'home'
  AND jsonb_array_length(COALESCE(data -> 'clientLogos', '[]'::jsonb)) = 0;
