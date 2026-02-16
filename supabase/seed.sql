-- Evida MVP: Seed Data (30+ supplements)
-- Türkçe claims, evidence_tags, risk_tags

INSERT INTO public.supplements (name, claims, evidence_tags, risk_tags, contraindications, notes)
VALUES
-- 1
('Magnezyum (glisinat/sitrat)',
 ARRAY['uyku','stres','kas'],
 ARRAY['heterojen_kanit','kucuk_rct_var','etki_buyuklugu_mucize_degil'],
 ARRAY['bobrek_yetmezligi_riski','ishal_riski','antibiyotik_emilim_etkilesimi'],
 ARRAY['ileri böbrek yetmezliği','şiddetli ishal eğilimi'],
 'Form önemli: glisinat daha iyi tolere edilebilir; sitrat laksatif etki yapabilir.'),

-- 2
('Melatonin',
 ARRAY['uyku'],
 ARRAY['uyku_latensi_icin_kanit','kisa_sureli_kanit_iyi','doz_onemli'],
 ARRAY['gunduz_sersemlik','gebelik_emzirme_belirsiz','otoimmün_belirsiz'],
 ARRAY['gebelik/emzirme (doktor onayı olmadan)'],
 'Jet lag/uykuya dalma sorununda daha tutarlı; uzun dönem kullanım kişiye göre.'),

-- 3
('D Vitamini',
 ARRAY['immün','kemik'],
 ARRAY['eksiklikte_fayda_net','genel_populasyonda_karisik','doz_olcumle'],
 ARRAY['hiperkalsemi_riski','tas_riski','sarkoid_belirsiz'],
 ARRAY['hiperkalsemi','granülomatöz hastalık (kontrolsüz)'],
 'En anlamlı senaryo eksiklik; hedef doz kan düzeyiyle ayarlanmalı.'),

-- 4
('Omega-3 (balık yağı)',
 ARRAY['kalp','inflamasyon','trigliserid'],
 ARRAY['trigliseridde_kanit','sonuclar_karisik','doz_formulasyon_onemli'],
 ARRAY['kanama_riski_artabilir','reflu','balik_alergisi'],
 ARRAY['balık/deniz ürünü alerjisi','yüksek kanama riski (doktor değerlendirmesi)'],
 'Yüksek TG için daha mantıklı; herkes için "şart" değil.'),

-- 5
('Kreatin monohidrat',
 ARRAY['performans','kas','beyin'],
 ARRAY['performansta_guclu_kanit','guvenlik_verisi_iyi','monohidrat_en_iyi'],
 ARRAY['bobrek_hastalik_belirsiz','sivi_tutulumu','gastro_rahatsizlik'],
 ARRAY['aktif böbrek hastalığı (doktor onayı olmadan)'],
 'Spor performansı için en tutarlı takviyelerden; su tüketimi önemli.'),

-- 6
('Protein tozu (whey/bitkisel)',
 ARRAY['kas','tokluk'],
 ARRAY['protein_acigi_kapamada_kanit','etki_beslenmeye_bagli','kalite_onemli'],
 ARRAY['sut_alerjisi','laktoz_intoleransi','bobrek_ileri_hasta'],
 ARRAY['süt proteini alerjisi (whey için)'],
 'Takviye değil gıda; hedef günlük protein tamamlamak.'),

-- 7
('Probiyotik (genel)',
 ARRAY['bagirsak'],
 ARRAY['susa_ozel_kanit','indikasyona_gore_degisir','genel_etiket_yetersiz'],
 ARRAY['immunsupresyon_riski','sibo_rahatsizlik','gaz_artisi'],
 ARRAY['ciddi immünsüpresyon','santral kateter/yoğun bakım'],
 E'''Probiyotik'' tek ürün değil; suş ve endikasyon belirleyici.'),

-- 8
('Prebiyotik (inülin/FOS)',
 ARRAY['bagirsak'],
 ARRAY['mikrobiyota_etkisi_var','semptomlarda_kisisel','doz_tolerans'],
 ARRAY['gaz_siskinlik','ibs_alevlenme'],
 ARRAY['şiddetli IBS alevlenmesi'],
 'Mikrobiyota için mantıklı ama GI toleransı sınırlandırır.'),

-- 9
('Psyllium (karnıyarık otu)',
 ARRAY['bagirsak','kolesterol'],
 ARRAY['kabizlikta_iyi_kanit','kolesterolde_makul_kanit','guvenlik_iyi'],
 ARRAY['ilac_emilim_etkisi','yetersiz_su_tikanma'],
 ARRAY['yutma güçlüğü','bağırsak tıkanıklığı şüphesi'],
 'Su şart; ilaçlarla araya zaman koymak gerekir.'),

-- 10
('Ashwagandha',
 ARRAY['stres','uyku'],
 ARRAY['kucuk_rct_var','kalite_degisken','etki_makul'],
 ARRAY['tiroid_etkisi_belirsiz','sedasyon','gebelik_kacin','karaciger_nadir'],
 ARRAY['gebelik','aktif karaciğer hastalığı (doktor onayı olmadan)'],
 'Stres için kanıt var ama herkes için risksiz değil; tiroid ve karaciğer dikkat.'),

-- 11
('L-theanine',
 ARRAY['stres','odak'],
 ARRAY['mucize_degil','kisa_sureli_etki','kucuk_kanit'],
 ARRAY['tansiyon_dusurme','sedasyon'],
 ARRAY['çok düşük tansiyon eğilimi'],
 'Kafeinle birlikte bazı kişilerde daha iyi tolere edilir.'),

-- 12
('Kafein',
 ARRAY['performans','odak'],
 ARRAY['performansta_guclu_kanit','doza_bagli','kisa_sureli'],
 ARRAY['anksiyete','uyku_bozar','hipertansiyon','aritmi_hassasiyet'],
 ARRAY['kontrolsüz hipertansiyon','aritmi eğilimi'],
 'En etkili ergogeniklerden ama uyku/stres hedefinde ters çalışabilir.'),

-- 13
('N-Asetilsistein (NAC)',
 ARRAY['antioksidan','solunum','karaciger'],
 ARRAY['indikasyona_gore_kanit','genelde_orta','karisik_sonuc'],
 ARRAY['gastro_rahatsizlik','astim_bronkospazm_nadir','kanama_belirsiz'],
 ARRAY['astımda dikkat (doktor önerisi)'],
 E'Bazı endikasyonlarda anlamlı; ''genel detoks'' söylemi abartılı.'),

-- 14
('Çinko',
 ARRAY['immün','cilt'],
 ARRAY['eksiklikte_fayda','ust_sinir_onemli','soguk_alg_karisik'],
 ARRAY['bakir_eksikligi','bulanti','antibiyotik_emilim_etkilesimi'],
 ARRAY['yüksek doz uzun süre'],
 'Kronik yüksek doz bakır eksikliği yapabilir; doz süre kritik.'),

-- 15
('Demir',
 ARRAY['enerji'],
 ARRAY['eksiklikte_fayda_net','rastgele_kullanim_zarar'],
 ARRAY['gastro_yan_etki','demir_yuklenmesi','enfeksiyon_riski_belirsiz'],
 ARRAY['demir yüklenmesi','tanısız kullanım'],
 E'Test olmadan başlanmamalı; eksiklik varsa en etkili ''takviye'' olabilir.'),

-- 16
('B12 Vitamini',
 ARRAY['enerji','sinir'],
 ARRAY['eksiklikte_fayda_net','genelde_guvenli','enerji_miti_yaygin'],
 ARRAY['akne_nadir','yanlis_beklenti'],
 ARRAY['özel kontrendikasyon nadir'],
 E'Eksiklik yoksa ''enerji'' etkisi genelde beklenti kaynaklı.'),

-- 17
('Folik asit',
 ARRAY['kan','gebelik'],
 ARRAY['gebelikte_guclu_kanit','eksiklikte_fayda'],
 ARRAY['b12_eksikligini_maskeleme'],
 ARRAY['B12 eksikliği değerlendirilmeden yüksek doz'],
 'Gebelik planında güçlü; diğer durumlarda doz dikkat.'),

-- 18
('Koenzim Q10',
 ARRAY['enerji','kalp'],
 ARRAY['kucuk_kanit','statin_miyalji_belirsiz','genelde_guvenli'],
 ARRAY['kanama_belirsiz','gastro_rahatsizlik'],
 ARRAY['yüksek kanama riski (doktor değerlendirmesi)'],
 'Bazı kişilerde fayda bildiriliyor; kanıt orta-heterojen.'),

-- 19
('Berberin',
 ARRAY['metabolizma','kan_sekeri'],
 ARRAY['metabolik_parametrelerde_orta_kanit','kalite_degisken','ilac_benzeri_etki'],
 ARRAY['ilac_etkilesimi','gebelik_kacin','hipoglisemi_riski','gastro_yan_etki'],
 ARRAY['gebelik/emzirme','çoklu ilaç kullanımı (doktor onayı olmadan)'],
 E'''Takviye'' gibi satılır ama ilaç benzeri; etkileşim ve doz önemli.'),

-- 20
('Resveratrol',
 ARRAY['longevity','antioksidan'],
 ARRAY['insan_kaniti_zayif','mekanizma_agirlikli','heterojen'],
 ARRAY['kanama_belirsiz','ilac_etkilesimi_belirsiz'],
 ARRAY['yüksek kanama riski'],
 'Popüler ama insan verisi sınırlı; vaatler abartılmaya çok açık.'),

-- 21
('Kurkumin',
 ARRAY['inflamasyon','eklem'],
 ARRAY['semptomlarda_orta_kanit','biyoyararlanım_sorunu','formulasyon_onemli'],
 ARRAY['kanama_riski','safra_kesesi','reflu'],
 ARRAY['safra taşı/safra yolu problemi','yüksek kanama riski'],
 E'Etkisi formülasyona bağlı; herkes için ''antiinflamatuvar'' değil.'),

-- 22
('Kolajen peptit',
 ARRAY['cilt','eklem'],
 ARRAY['cilt_elastikiyette_orta_kanit','etki_kucuk','pazarlama_yuksek'],
 ARRAY['alerji','yanlis_beklenti'],
 ARRAY['hayvansal kaynak alerjisi'],
 E'Fayda olabilir ama ''şart'' değil; protein alımıyla karışır.'),

-- 23
('Biotin',
 ARRAY['sac','tirnak'],
 ARRAY['eksiklik_nadir','genelde_kanit_zayif','pazarlama_yuksek'],
 ARRAY['laboratuvar_testlerini_bozer'],
 ARRAY['tiroid/troponin gibi testlerden önce yüksek doz'],
 'Yüksek doz biotin bazı lab testlerini bozabilir; risk iletişimi şart.'),

-- 24
('L-Glutamin',
 ARRAY['bagirsak','performans'],
 ARRAY['ozel_durumlarda_kanit','genelde_karisik','mekanizma_agirlikli'],
 ARRAY['gastro_rahatsizlik'],
 ARRAY['özel kontrendikasyon nadir'],
 E'''Bağırsak bariyeri'' iddiası popüler ama herkeste kanıtlı değil.'),

-- 25
('L-arginine',
 ARRAY['performans','damar'],
 ARRAY['etki_karisik','nitrik_oksit_mekanizmasi','kucuk_kanit'],
 ARRAY['tansiyon_dusurme','herpes_alevlenme_belirsiz'],
 ARRAY['çok düşük tansiyon'],
 E'Bazı kişilerde ''pump'' etkisi; kanıt tutarsız.'),

-- 26
('L-carnitine',
 ARRAY['enerji','metabolizma'],
 ARRAY['kilo_kaybinda_zayif','performansta_karisik','pazarlama_yuksek'],
 ARRAY['koku','gastro','tmao_endise_belirsiz'],
 ARRAY['özel kontrendikasyon nadir'],
 'Kilo kaybı vaatleri abartılı; bazı endikasyonlarda kullanımı var.'),

-- 27
('Multivitamin',
 ARRAY['genel'],
 ARRAY['eksiklik_riski_olanlarda_makul','genelde_etki_kucuk','heterojen'],
 ARRAY['fazla_doz_riski','A_vit_toksisite','ilac_etkilesimi_belirsiz'],
 ARRAY['yüksek doz A/D içeren ürünler (doktor kontrolü olmadan)'],
 E'''Sigorta'' gibi görülüyor; beslenme kötü değilse etkisi küçük.'),

-- 28
('Lactase enzimi',
 ARRAY['bagirsak'],
 ARRAY['laktoz_intoleransinda_iyi_kanit','indikasyona_ozel'],
 ARRAY['dusuk_risk'],
 ARRAY['özel kontrendikasyon nadir'],
 'Doğru kişide çok işe yarar; genel probiyotik gibi değil, hedefli.'),

-- 29
('Simetikon',
 ARRAY['bagirsak'],
 ARRAY['semptomatik_fayda','guvenlik_iyi'],
 ARRAY['dusuk_risk'],
 ARRAY['özel kontrendikasyon nadir'],
 'Gaz şikayetinde semptomatik; kök nedeni çözmeyebilir.'),

-- 30 (ek)
('Spirulina',
 ARRAY['enerji','immün','antioksidan'],
 ARRAY['kucuk_kanit','besin_degeri_yuksek','karisik_sonuc'],
 ARRAY['agir_metal_kontaminasyon','otoimmün_belirsiz'],
 ARRAY['otoimmün hastalık (doktor onayı olmadan)'],
 'Besin değeri yüksek ama kalite kontrolü kritik; ağır metal riski var.'),

-- 31 (ek)
('Selenyum',
 ARRAY['immün','tiroid'],
 ARRAY['eksiklikte_fayda','ust_sinir_onemli','toksisite_riski'],
 ARRAY['selenyum_toksisite','ilaç_etkilesimi_belirsiz'],
 ARRAY['yüksek doz uzun süre (toksisite)'],
 'Eksiklikte tiroid fonksiyonu için faydalı; aşırı doz tehlikeli.')

ON CONFLICT (name) DO NOTHING;
