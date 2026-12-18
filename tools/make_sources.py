# -*- coding: utf-8 -*-
import os, json, html
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
credits=json.load(open(os.path.join(ROOT,'assets/images/credits.json'),encoding='utf-8'))
# order by object group then filename
order={'sinaia':0,'hurezi':1,'brancoveanu':2,'mogosoaia':3}
def key(x):
    fn=x['filename']
    if fn.startswith('sinaia'): g=0
    elif fn.startswith('hurezi'): g=1
    elif fn.startswith('brancoveanu'): g=2
    else: g=3
    return (g,fn)
credits=sorted(credits,key=key)
bibs=[
 ('Agerpres.','FRAGMENT DE ISTORIE: A început domnia în Țara Românească a lui Constantin Brâncoveanu (29 octombrie 1688).','Agerpres — Documentare, 25.10.2023.','https://agerpres.ro/documentare/2023/10/25/fragment-de-istorie-a-inceput-domnia-in-ara-romaneasca-a-lui-constantin-brancoveanu-29-octombrie-168--1193840'),
 ('Arhiepiscopia Bucureștilor.','Mănăstirea Sinaia.','','https://arhiepiscopiabucurestilor.ro/exarhat/manastiri/manastirea-sinaia'),
 ('Badea, Anca.','Palatul de la Mogoșoaia.','București – Materiale de Istorie și Muzeografie, XXVIII, 2014. P. 131–142.','https://bmim.muzeulbucurestiului.ro/fisiere/28-Bucuresti-Materiale-de-Istorie-si-Muzeografie-XXVIII-2014_133.pdf'),
 ('Barbu, Daniel.','Le triomphe du sériel : le modèle artistique de l’époque de Brâncoveanu et sa diffusion au XVIIIe siècle.','Revue des études sud-est européennes, XXVI/4, 1988. P. 295–304.','https://revista.acadsudest.ro/Arhiv%C4%83/Revista%201988/RESEE%201988,%204.pdf'),
 ('Britannica.','Walachia; Bucharest.','Encyclopaedia Britannica. Архивные копии 2018 и 2015 гг.','https://web.archive.org/web/20180919141637/https://www.britannica.com/place/Walachia'),
 ('CIMEC.','Mănăstirea „Sfinții Împărați Constantin și Elena” Hurezi (Horezu).','Lăcașuri de cult din România.','https://lacasuridecult.cimec.ro/RO/Documente/ASP/detaliu.asp?k=2360-1'),
 ('CIMEC.','Palatul Mogoșoaia.','Calendarul cultural.','https://cimec.ro/id-03-istorie/calendarul-cultural/palatul-mogosoaia/'),
 ('Columbia Encyclopedia.','Karlowitz, Treaty of.','The Columbia Encyclopedia, 6th ed.','https://www.encyclopedia.com/reference/encyclopedias-almanacs-transcripts-and-maps/karlowitz-treaty'),
 ('Florea, Vasile.','Istoria artei românești.','București: Litera, 2007. 808 p. ISBN 978-973-675-411-1. Полный текст в открытом доступе не найден; издание проверено по каталогу Princeton. Страницы не цитировались.','https://catalog.princeton.edu/catalog/9957311973506421'),
 ('Maxa, Adriana.','Ornamentul în piatră la Palatul Mogoșoaia.','Acta Musei Napocensis, XIII, 1976. P. 373–383.','https://biblioteca-digitala.ro/reviste/ACTA-MUSEI-NAPOCENSIS/dl.asp?filename=13-ACTA-MUSEI-NAPOCENSIS-XIII-1976_427.pdf'),
 ('Măgureanu, Nectarie.','Mănăstirea Sinaia.','București: Athena, 2000. ISBN 973-8006-27-9.','http://www.manastireasinaia.ro/2000-MAGUREANU_scan_ocr_MH.pdf'),
 ('Monumentele României (MonRo).','Mănăstirea Sinaia; Biserica „Adormirea Maicii Domnului”; Mănăstirea Hurezi; Palatul Mogoșoaia.','','https://www.monumenteromania.ro/monumente/detalii/ro/Manastirea%20Sinaia/16306'),
 ('Palatele Brâncovenești de la Porțile Bucureștiului.','Prezentare.','','https://palatebrancovenesti.ro/despre-noi/prezentare/'),
 ('Pippidi, Andrei.','Pouvoir et culture en Valachie sous Constantin Brancovan.','Revue des études sud-est européennes, XXVI/4, 1988. P. 285–294.','https://revista.acadsudest.ro/Arhiv%C4%83/Revista%201988/RESEE%201988,%204.pdf'),
 ('Pop, Protos. Irineu.','Mînăstirea Sinaia.','București: Editată de Arhiepiscopia Bucureștilor, 1984.','http://www.manastireasinaia.ro/1984-POP_Minastirea_Sinaia.pdf'),
 ('Tezaur brâncovenesc.','Hurezi Monastery.','','https://muzee-religioase-hurezi-brancoveni.ro/en/item/manastirea-hurezi'),
 ('UNESCO World Heritage Centre.','Monastery of Horezu, ref. 597.','','https://whc.unesco.org/en/list/597/'),
]
def bib_html():
    items=[]
    for a,t,p,u in bibs:
        s=f'<li><span class="author">{html.escape(a)}</span> <span class="title">{html.escape(t)}</span>'
        if p: s+=f' {html.escape(p)}'
        s+=f'<a class="url" href="{html.escape(u)}" target="_blank" rel="noopener">{html.escape(u)}</a></li>'
        items.append(s)
    return '\n'.join(items)
def rows():
    out=[]
    for x in credits:
        obj=x.get('caption_ru') or x.get('object') or x['filename']
        auth=x.get('author','')
        lic=x.get('license','')
        src=x.get('source_page','')
        out.append(f'''<tr>
<td><img loading="lazy" src="assets/images/{html.escape(x['filename'])}" alt=""></td>
<td><span class="obj">{html.escape(obj)}</span><span class="file">{html.escape(x['filename'])}</span></td>
<td>{html.escape(auth)}</td>
<td>{html.escape(lic)}{(' · <a href="'+html.escape(x['license_url'])+'" target="_blank" rel="noopener">текст лицензии</a>') if x.get('license_url') else ''}</td>
<td><a href="{html.escape(src)}" target="_blank" rel="noopener">страница файла</a></td>
</tr>''')
    return '\n'.join(out)
page=f'''<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Источники и кредиты фотографий — Брынковянский стиль в Мунтении</title>
<link rel="stylesheet" href="assets/css/sources.css">
</head>
<body>
<div class="page">
<a class="brand" href="index.html">← К презентации</a>
<h1>Источники<br>и кредиты фотографий</h1>
<p class="lead">Полный список литературы, онлайн-ресурсов и всех 29 изображений, использованных в презентации «Особенности брынковянского стиля в архитектуре Мунтении в конце XVII века». Даты обращения — 18.12.2026.</p>
<div class="note">Книга Василе Флориа «Istoria artei românești» (Litera, 2007) включена как проверенное издание, но её полный текст не был доступен; конкретные страницы не цитировались. Полная библиография с комментариями — в <a href="docs/bibliography.md">docs/bibliography.md</a>.</div>
<h2>Библиография</h2>
<ol class="bib">{bib_html()}</ol>
<h2>Фотографии</h2>
<p class="note">Все изображения — реальные фотографии памятников или историческая гравюра 1714 года; изображения, созданные ИИ, не использовались. Подписи к фотографиям на слайдах соответствуют объектам; для Могошоаи различаются лоджия западного фасада, большой фойшор восточного фасада и малые фойшоры.</p>
<table class="photo-table">
<thead><tr><th>Миниатюра</th><th>Объект и подпись</th><th>Автор</th><th>Лицензия</th><th>Источник</th></tr></thead>
<tbody>
{rows()}
</tbody>
</table>
<div class="foot">
<p>Слайд 30 презентации содержит краткий алфавитный список; здесь — расширенная версия. Технические данные: <a href="assets/images/credits.json">assets/images/credits.json</a>; полный список литературы: <a href="docs/bibliography.md">docs/bibliography.md</a>.</p>
<p>Википедия использовалась только для навигации и первичного поиска и не указана как первоисточник. Спорные даты (1709 для ктиторского портрета, точная дата освящения Хорезу) сопровождаются оговорками в заметках докладчика.</p>
</div>
</div>
</body>
</html>'''
open(os.path.join(ROOT,'sources.html'),'w',encoding='utf-8').write(page)
print('sources',len(credits))
