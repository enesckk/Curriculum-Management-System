import requests
from bs4 import BeautifulSoup
import pandas as pd
import json
import re

def scrape_ntmyo_academic_staff():
    """NTMYO akademik personel bilgilerini çeker"""
    
    url = "https://ntmyo.gantep.edu.tr/akademik-personel.html"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        print(f"Akademik personel sayfası çekiliyor: {url}")
        response = requests.get(url, headers=headers, timeout=10, verify=False)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # APersonel class'ına sahip div'leri bul
        apersonel_divs = soup.find_all('div', class_='APersonel')
        print(f"Bulunan APersonel div sayısı: {len(apersonel_divs)}")
        
        staff_members = []
        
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
        
        print(f"Başarıyla çekilen personel sayısı: {len(staff_members)}")
        
        if staff_members:
            # Verileri JSON olarak kaydet
            with open('ntmyo_academic_staff.json', 'w', encoding='utf-8') as f:
                json.dump(staff_members, f, ensure_ascii=False, indent=2)
            
            # CSV olarak da kaydet
            df = pd.DataFrame(staff_members)
            df.to_csv('ntmyo_academic_staff.csv', index=False, encoding='utf-8')
            
            print(f"\nVeriler kaydedildi:")
            print(f"  - ntmyo_academic_staff.json ({len(staff_members)} kayıt)")
            print(f"  - ntmyo_academic_staff.csv ({len(staff_members)} kayıt)")
            
            # İlk 10 kaydı göster
            print("\nİlk 10 akademik personel:")
            for i, staff in enumerate(staff_members[:10]):
                print(f"  {i+1}. {staff['title']} {staff['name']} - {staff['position']}")
        
        return staff_members
        
    except Exception as e:
        print(f"Hata oluştu: {e}")
        return []

if __name__ == "__main__":
    print("NTMYO Akademik Personel Veri Çekme İşlemi Başlıyor...")
    staff_data = scrape_ntmyo_academic_staff()
    print("\nVeri çekme işlemi tamamlandı!")
