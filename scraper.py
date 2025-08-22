import requests
from bs4 import BeautifulSoup
import pandas as pd
import json
import time
import re

def scrape_ntmyo_data():
    """Gaziantep Üniversitesi Nizip Turgut Özal MYO'dan veri çeker"""
    
    base_url = "https://ntmyo.gantep.edu.tr/"
    
    # Headers ekleyelim (bot olarak algılanmamak için)
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        # Ana sayfayı çekelim
        print("Ana sayfa çekiliyor...")
        response = requests.get(base_url, headers=headers, timeout=10, verify=False)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Sayfa içeriğini kaydedelim
        with open('ntmyo_page.html', 'w', encoding='utf-8') as f:
            f.write(soup.prettify())
        
        print("Sayfa kaydedildi: ntmyo_page.html")
        
        # Menü linklerini bulalım
        menu_links = []
        for link in soup.find_all('a', href=True):
            href = link.get('href')
            text = link.get_text(strip=True)
            if href and text:
                menu_links.append({
                    'text': text,
                    'href': href if href.startswith('http') else base_url + href.lstrip('/')
                })
        
        print(f"Bulunan linkler: {len(menu_links)}")
        for link in menu_links[:10]:  # İlk 10 linki göster
            print(f"  - {link['text']}: {link['href']}")
        
        # Akademik personel sayfasını arayalım
        academic_pages = []
        for link in menu_links:
            text_lower = link['text'].lower()
            if any(keyword in text_lower for keyword in ['akademik', 'personel', 'öğretim', 'hoca', 'öğretmen']):
                academic_pages.append(link)
        
        print(f"\nAkademik personel sayfaları: {len(academic_pages)}")
        for page in academic_pages:
            print(f"  - {page['text']}: {page['href']}")
        
        # Bölümler sayfasını arayalım
        department_pages = []
        for link in menu_links:
            text_lower = link['text'].lower()
            if any(keyword in text_lower for keyword in ['bölüm', 'program', 'anabilim']):
                department_pages.append(link)
        
        print(f"\nBölüm sayfaları: {len(department_pages)}")
        for page in department_pages:
            print(f"  - {page['text']}: {page['href']}")
        
        return {
            'menu_links': menu_links,
            'academic_pages': academic_pages,
            'department_pages': department_pages
        }
        
    except Exception as e:
        print(f"Hata oluştu: {e}")
        return None

def scrape_academic_staff_direct():
    """Akademik personel sayfasını doğrudan çeker"""
    url = "https://ntmyo.gantep.edu.tr/akademik-personel.html"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        print(f"Akademik personel sayfası doğrudan çekiliyor: {url}")
        response = requests.get(url, headers=headers, timeout=10, verify=False)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Sayfa içeriğini kaydedelim
        with open('academic_staff_page.html', 'w', encoding='utf-8') as f:
            f.write(soup.prettify())
        
        print("Akademik personel sayfası kaydedildi: academic_staff_page.html")
        
        # Personel bilgilerini bulalım
        staff_members = []
        
        # Farklı HTML yapılarını deneyelim
        # Tablo yapısı
        tables = soup.find_all('table')
        for table in tables:
            rows = table.find_all('tr')
            for row in rows[1:]:  # İlk satır başlık olabilir
                cells = row.find_all(['td', 'th'])
                if len(cells) >= 2:
                    name = cells[0].get_text(strip=True) if cells[0] else ""
                    title = cells[1].get_text(strip=True) if len(cells) > 1 and cells[1] else ""
                    if name and len(name) > 2 and not name.startswith('Ana Sayfa'):
                        staff_members.append({
                            'name': name,
                            'title': title,
                            'department': 'NTMYO'
                        })
        
        # Liste yapısı
        if not staff_members:
            lists = soup.find_all(['ul', 'ol'])
            for ul in lists:
                items = ul.find_all('li')
                for item in items:
                    text = item.get_text(strip=True)
                    if text and len(text) > 5 and not text.startswith('Ana Sayfa'):
                        # İsim ve unvanı ayırmaya çalışalım
                        parts = text.split('-')
                        if len(parts) >= 2:
                            name = parts[0].strip()
                            title = parts[1].strip()
                        else:
                            name = text
                            title = ""
                        
                        if name and len(name) > 2:
                            staff_members.append({
                                'name': name,
                                'title': title,
                                'department': 'NTMYO'
                            })
        
        # Div yapısı
        if not staff_members:
            divs = soup.find_all('div', class_=lambda x: x and any(keyword in x.lower() for keyword in ['personel', 'akademik', 'hoca', 'öğretim']))
            for div in divs:
                text = div.get_text(strip=True)
                if text and len(text) > 10:
                    lines = text.split('\n')
                    for line in lines:
                        line = line.strip()
                        if line and len(line) > 5 and not line.startswith('Ana Sayfa'):
                            staff_members.append({
                                'name': line,
                                'title': '',
                                'department': 'NTMYO'
                            })
        
        # APersonel class'ına sahip div'leri bulalım
        if not staff_members:
            apersonel_divs = soup.find_all('div', class_='APersonel')
            for div in apersonel_divs:
                # İsim ve unvan bilgisini al
                h3_tag = div.find('h3')
                if h3_tag:
                    name_text = h3_tag.get_text(strip=True)
                    if name_text:
                        # Akademik unvanları kontrol et
                        academic_titles = ['Prof. Dr.', 'Doç. Dr.', 'Dr. Öğr. Üyesi', 'Öğr. Gör. Dr.', 'Öğr. Gör.', 'Arş. Gör. Dr.', 'Arş. Gör.']
                        
                        title = ""
                        name = name_text
                        
                        for academic_title in academic_titles:
                            if academic_title in name_text:
                                title = academic_title
                                name = name_text.replace(academic_title, '').strip()
                                break
                        
                        if name and len(name) > 2:
                            # Pozisyon bilgisini al
                            p_tag = div.find('p')
                            position = p_tag.get_text(strip=True) if p_tag else ""
                            
                            staff_members.append({
                                'name': name,
                                'title': title,
                                'position': position,
                                'department': 'NTMYO'
                            })
        
        print(f"Bulunan personel sayısı: {len(staff_members)}")
        return staff_members
        
    except Exception as e:
        print(f"Akademik personel çekilirken hata: {e}")
        return []

if __name__ == "__main__":
    print("Gaziantep Üniversitesi Nizip Turgut Özal MYO Veri Çekme İşlemi Başlıyor...")
    
    # Ana sayfa verilerini çekelim
    data = scrape_ntmyo_data()
    
    if data and data['academic_pages']:
        # Doğru akademik personel sayfasını bulalım
        correct_academic_page = None
        for page in data['academic_pages']:
            if 'akademik-personel.html' in page['href']:
                correct_academic_page = page
                break
        
        if correct_academic_page:
            staff_data = scrape_academic_staff_direct()
        else:
            print("Doğru akademik personel sayfası bulunamadı!")
            staff_data = []
        
        if staff_data:
            # Verileri JSON olarak kaydedelim
            with open('ntmyo_staff.json', 'w', encoding='utf-8') as f:
                json.dump(staff_data, f, ensure_ascii=False, indent=2)
            
            # CSV olarak da kaydedelim
            df = pd.DataFrame(staff_data)
            df.to_csv('ntmyo_staff.csv', index=False, encoding='utf-8')
            
            print(f"\nVeriler kaydedildi:")
            print(f"  - ntmyo_staff.json ({len(staff_data)} kayıt)")
            print(f"  - ntmyo_staff.csv ({len(staff_data)} kayıt)")
            
            # İlk birkaç kaydı gösterelim
            print("\nİlk 5 personel:")
            for i, staff in enumerate(staff_data[:5]):
                print(f"  {i+1}. {staff['name']} - {staff['title']}")
    
    print("\nVeri çekme işlemi tamamlandı!")
