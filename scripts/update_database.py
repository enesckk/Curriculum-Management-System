#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
import os
from bs4 import BeautifulSoup
import re

def scrape_ntmyo_academic_staff():
    """NTMYO akademik personel verilerini çek"""
    url = "https://ntmyo.gantep.edu.tr/akademik-personel.html"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        response = requests.get(url, headers=headers, timeout=10, verify=False)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # HTML'i kaydet
        with open('academic_staff_page.html', 'w', encoding='utf-8') as f:
            f.write(soup.prettify())
        
        staff_members = []
        
        # APersonel div'lerini bul
        apersonel_divs = soup.find_all('div', class_='APersonel')
        for div in apersonel_divs:
            h3_tag = div.find('h3')
            if h3_tag:
                name_text = h3_tag.get_text(strip=True)
                if name_text:
                    academic_titles = ['Prof. Dr.', 'Doç. Dr.', 'Dr. Öğr. Üyesi', 'Öğr. Gör. Dr.', 'Öğr. Gör.', 'Arş. Gör. Dr.', 'Arş. Gör.']
                    title = ""
                    name = name_text
                    
                    for academic_title in academic_titles:
                        if academic_title in name_text:
                            title = academic_title
                            name = name_text.replace(academic_title, '').strip()
                            break
                    
                    if name and len(name) > 2:
                        p_tag = div.find('p')
                        position = p_tag.get_text(strip=True) if p_tag else ""
                        
                        # Email oluştur
                        email = f"{name.lower().replace(' ', '.').replace('ç', 'c').replace('ğ', 'g').replace('ı', 'i').replace('ö', 'o').replace('ş', 's').replace('ü', 'u')}@ntmyo.edu.tr"
                        
                        staff_members.append({
                            'instructor_id': f"NTMYO_{len(staff_members)+1:03d}",
                            'name': name,
                            'title': title,
                            'department': 'NTMYO',
                            'email': email
                        })
        
        return staff_members
        
    except Exception as e:
        print(f"Error scraping academic staff: {e}")
        return []

def create_ntmyo_departments():
    """NTMYO bölümlerini oluştur"""
    departments = [
        {
            "id": "ntmyo_el_sanatlari",
            "name": "El Sanatları",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_halicilik",
            "name": "Halıcılık ve Kilimcilik",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_mimari_dekoratif",
            "name": "Mimari Dekoratif Sanatlar",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_kuyumculuk",
            "name": "Kuyumculuk ve Takı Tasarımı",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_makine_metal",
            "name": "Makine ve Metal Teknolojileri",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_gida",
            "name": "Gıda İşleme",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_tekstil",
            "name": "Tekstil, Giyim, Ayakkabı ve Deri",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_kimya",
            "name": "Kimya ve Kimyasal İşleme Teknolojisi",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_elektronik",
            "name": "Elektronik ve Otomasyon",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_elektrik",
            "name": "Elektrik ve Enerji",
            "classes": ["1. Sınıf", "2. Sınıf"]
        },
        {
            "id": "ntmyo_motorlu_araclar",
            "name": "Motorlu Araçlar ve Ulaştırma Teknolojisi",
            "classes": ["1. Sınıf", "2. Sınıf"]
        }
    ]
    return departments

def create_ntmyo_rooms():
    """NTMYO dersliklerini oluştur"""
    rooms = [
        {
            "room_id": "NTMYO_A101",
            "name": "A Blok 101 Derslik",
            "capacity": 40,
            "type": "lecture",
            "building": "A Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Projeksiyon", "Beyaz Tahta"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_A102",
            "name": "A Blok 102 Derslik",
            "capacity": 35,
            "type": "lecture",
            "building": "A Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Projeksiyon", "Beyaz Tahta"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_A103",
            "name": "A Blok 103 Derslik",
            "capacity": 30,
            "type": "lecture",
            "building": "A Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Projeksiyon", "Beyaz Tahta"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_B101",
            "name": "B Blok 101 Derslik",
            "capacity": 45,
            "type": "lecture",
            "building": "B Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Projeksiyon", "Beyaz Tahta", "Ses Sistemi"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_B102",
            "name": "B Blok 102 Derslik",
            "capacity": 40,
            "type": "lecture",
            "building": "B Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Projeksiyon", "Beyaz Tahta"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_LAB1",
            "name": "Bilgisayar Laboratuvarı 1",
            "capacity": 24,
            "type": "lab",
            "building": "B Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Bilgisayar", "Projeksiyon", "Network"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_LAB2",
            "name": "Bilgisayar Laboratuvarı 2",
            "capacity": 20,
            "type": "lab",
            "building": "B Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Bilgisayar", "Projeksiyon", "Network"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE1",
            "name": "El Sanatları Atölyesi 1",
            "capacity": 20,
            "type": "lab",
            "building": "C Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Çalışma Masaları", "Aletler", "Malzemeler"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE2",
            "name": "Halı Dokuma Atölyesi",
            "capacity": 15,
            "type": "lab",
            "building": "C Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Dokuma Tezgahları", "İplikler", "Desenler"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE3",
            "name": "Kuyumculuk Atölyesi",
            "capacity": 12,
            "type": "lab",
            "building": "C Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Kuyumculuk Aletleri", "Mücevher Masaları", "Güvenlik Sistemi"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE4",
            "name": "Makine Atölyesi",
            "capacity": 18,
            "type": "lab",
            "building": "D Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Torna Tezgahları", "Freze Tezgahları", "El Aletleri"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE5",
            "name": "Gıda Laboratuvarı",
            "capacity": 16,
            "type": "lab",
            "building": "D Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Gıda İşleme Ekipmanları", "Analiz Cihazları", "Soğutucular"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE6",
            "name": "Tekstil Atölyesi",
            "capacity": 22,
            "type": "lab",
            "building": "D Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Dikim Makineleri", "Kumaşlar", "Kalıplar"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE7",
            "name": "Kimya Laboratuvarı",
            "capacity": 14,
            "type": "lab",
            "building": "E Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Kimya Ekipmanları", "Analiz Cihazları", "Havalandırma"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        },
        {
            "room_id": "NTMYO_ATOLYE8",
            "name": "Elektronik Laboratuvarı",
            "capacity": 20,
            "type": "lab",
            "building": "E Blok",
            "campus": "NTMYO Kampüsü",
            "equipment": ["Elektronik Devre Kartları", "Osiloskop", "Multimetre"],
            "availability_days": ["Mon", "Tue", "Wed", "Thu", "Fri"]
        }
    ]
    return rooms

def create_ntmyo_courses():
    """NTMYO derslerini oluştur"""
    courses = [
        {
            "course_id": "NTMYO_101",
            "name": "Temel Matematik",
            "department": "El Sanatları",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": False,
            "target_class": "El Sanatları 1. Sınıf",
            "ects": 4,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_001", "NTMYO_002"]
        },
        {
            "course_id": "NTMYO_102",
            "name": "Temel Fizik",
            "department": "El Sanatları",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": False,
            "target_class": "El Sanatları 1. Sınıf",
            "ects": 3,
            "hours_per_week": 2,
            "instructor_preferences": ["NTMYO_003", "NTMYO_004"]
        },
        {
            "course_id": "NTMYO_103",
            "name": "El Sanatları Tarihi",
            "department": "El Sanatları",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": False,
            "target_class": "El Sanatları 1. Sınıf",
            "ects": 2,
            "hours_per_week": 2,
            "instructor_preferences": ["NTMYO_005", "NTMYO_006"]
        },
        {
            "course_id": "NTMYO_104",
            "name": "Halı Dokuma Teknikleri",
            "department": "Halıcılık ve Kilimcilik",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Halıcılık ve Kilimcilik 1. Sınıf",
            "ects": 5,
            "hours_per_week": 4,
            "instructor_preferences": ["NTMYO_007", "NTMYO_008"]
        },
        {
            "course_id": "NTMYO_105",
            "name": "Kilim Desen Tasarımı",
            "department": "Halıcılık ve Kilimcilik",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Halıcılık ve Kilimcilik 1. Sınıf",
            "ects": 4,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_009", "NTMYO_010"]
        },
        {
            "course_id": "NTMYO_106",
            "name": "Mimari Dekoratif Sanatlar",
            "department": "Mimari Dekoratif Sanatlar",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Mimari Dekoratif Sanatlar 1. Sınıf",
            "ects": 6,
            "hours_per_week": 4,
            "instructor_preferences": ["NTMYO_011", "NTMYO_012"]
        },
        {
            "course_id": "NTMYO_107",
            "name": "Kuyumculuk Teknikleri",
            "department": "Kuyumculuk ve Takı Tasarımı",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Kuyumculuk ve Takı Tasarımı 1. Sınıf",
            "ects": 6,
            "hours_per_week": 4,
            "instructor_preferences": ["NTMYO_013", "NTMYO_014"]
        },
        {
            "course_id": "NTMYO_108",
            "name": "Makine Elemanları",
            "department": "Makine ve Metal Teknolojileri",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": False,
            "target_class": "Makine ve Metal Teknolojileri 1. Sınıf",
            "ects": 4,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_015", "NTMYO_016"]
        },
        {
            "course_id": "NTMYO_109",
            "name": "Gıda Kimyası",
            "department": "Gıda İşleme",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Gıda İşleme 1. Sınıf",
            "ects": 5,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_017", "NTMYO_018"]
        },
        {
            "course_id": "NTMYO_110",
            "name": "Tekstil Teknolojisi",
            "department": "Tekstil, Giyim, Ayakkabı ve Deri",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Tekstil, Giyim, Ayakkabı ve Deri 1. Sınıf",
            "ects": 5,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_019", "NTMYO_020"]
        },
        {
            "course_id": "NTMYO_111",
            "name": "Kimya Laboratuvarı",
            "department": "Kimya ve Kimyasal İşleme Teknolojisi",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Kimya ve Kimyasal İşleme Teknolojisi 1. Sınıf",
            "ects": 4,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_021", "NTMYO_022"]
        },
        {
            "course_id": "NTMYO_112",
            "name": "Elektronik Devreler",
            "department": "Elektronik ve Otomasyon",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Elektronik ve Otomasyon 1. Sınıf",
            "ects": 5,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_023", "NTMYO_024"]
        },
        {
            "course_id": "NTMYO_113",
            "name": "Elektrik Tesisatı",
            "department": "Elektrik ve Enerji",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Elektrik ve Enerji 1. Sınıf",
            "ects": 5,
            "hours_per_week": 3,
            "instructor_preferences": ["NTMYO_025", "NTMYO_026"]
        },
        {
            "course_id": "NTMYO_114",
            "name": "Motor Teknolojisi",
            "department": "Motorlu Araçlar ve Ulaştırma Teknolojisi",
            "level": "Önlisans",
            "course_type": "zorunlu",
            "is_laboratory": True,
            "target_class": "Motorlu Araçlar ve Ulaştırma Teknolojisi 1. Sınıf",
            "ects": 6,
            "hours_per_week": 4,
            "instructor_preferences": ["NTMYO_027", "NTMYO_028"]
        },
        {
            "course_id": "NTMYO_115",
            "name": "Bilgisayar Destekli Tasarım",
            "department": "El Sanatları",
            "level": "Önlisans",
            "course_type": "seçmeli",
            "is_laboratory": True,
            "target_class": "El Sanatları 2. Sınıf",
            "ects": 3,
            "hours_per_week": 2,
            "instructor_preferences": ["NTMYO_029", "NTMYO_030"]
        }
    ]
    return courses

def update_database():
    """Veritabanını güncelle"""
    print("🔄 NTMYO verilerini çekiliyor...")
    
    # NTMYO akademik personel verilerini çek
    instructors = scrape_ntmyo_academic_staff()
    
    # Diğer verileri oluştur
    departments = create_ntmyo_departments()
    rooms = create_ntmyo_rooms()
    courses = create_ntmyo_courses()
    
    # Data klasörünü oluştur
    data_dir = "data"
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)
    
    # Verileri kaydet
    with open(f"{data_dir}/instructors.json", 'w', encoding='utf-8') as f:
        json.dump(instructors, f, ensure_ascii=False, indent=2)
    
    with open(f"{data_dir}/departments.json", 'w', encoding='utf-8') as f:
        json.dump(departments, f, ensure_ascii=False, indent=2)
    
    with open(f"{data_dir}/rooms.json", 'w', encoding='utf-8') as f:
        json.dump(rooms, f, ensure_ascii=False, indent=2)
    
    with open(f"{data_dir}/courses.json", 'w', encoding='utf-8') as f:
        json.dump(courses, f, ensure_ascii=False, indent=2)
    
    print(f"✅ Veritabanı güncellendi!")
    print(f"📊 {len(instructors)} öğretim üyesi")
    print(f"📊 {len(departments)} bölüm")
    print(f"📊 {len(rooms)} derslik")
    print(f"📊 {len(courses)} ders")

if __name__ == "__main__":
    update_database()
