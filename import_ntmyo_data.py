import json
import os

def convert_ntmyo_data_to_system_format():
    """NTMYO verilerini sistem formatına dönüştürür"""
    
    # Çekilen verileri oku
    with open('ntmyo_academic_staff.json', 'r', encoding='utf-8') as f:
        ntmyo_staff = json.load(f)
    
    # Sistem için instructor formatına dönüştür
    instructors = []
    instructor_id_counter = 1
    
    # Unvan eşleştirmesi
    title_mapping = {
        'Prof. Dr.': 'Profesör',
        'Doç. Dr.': 'Doçent', 
        'Dr. Öğr. Üyesi': 'Öğretim Üyesi',
        'Öğr. Gör. Dr.': 'Öğretim Üyesi',
        'Öğr. Gör.': 'Asistan',
        'Arş. Gör. Dr.': 'Araştırma Görevlisi',
        'Arş. Gör.': 'Araştırma Görevlisi'
    }
    
    for staff in ntmyo_staff:
        instructor = {
            'instructor_id': f'NTMYO_{instructor_id_counter:03d}',
            'name': staff['name'],
            'department': 'NTMYO',
            'title': title_mapping.get(staff['title'], 'Öğretim Üyesi'),
            'max_hours_per_day': 6,
            'max_hours_per_week': 20,
            'preferred_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            'preferred_timebands': [
                {'start': '09:00', 'end': '12:00'},
                {'start': '13:00', 'end': '17:00'}
            ],
            'availability': [
                {'day': 'Mon', 'start': '09:00', 'end': '17:00'},
                {'day': 'Tue', 'start': '09:00', 'end': '17:00'},
                {'day': 'Wed', 'start': '09:00', 'end': '17:00'},
                {'day': 'Thu', 'start': '09:00', 'end': '17:00'},
                {'day': 'Fri', 'start': '09:00', 'end': '17:00'}
            ]
        }
        
        instructors.append(instructor)
        instructor_id_counter += 1
    
    # Bölümler oluştur
    departments = [
        {
            'id': 'ntmyo_el_sanatlari',
            'name': 'El Sanatları',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_halicilik',
            'name': 'Halıcılık ve Kilimcilik',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_mimari_dekoratif',
            'name': 'Mimari Dekoratif Sanatlar',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_kuyumculuk',
            'name': 'Kuyumculuk ve Takı Tasarımı',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_makine_metal',
            'name': 'Makine ve Metal Teknolojileri',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_gida',
            'name': 'Gıda İşleme',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_tekstil',
            'name': 'Tekstil, Giyim, Ayakkabı ve Deri',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_kimya',
            'name': 'Kimya ve Kimyasal İşleme Teknolojisi',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_elektronik',
            'name': 'Elektronik ve Otomasyon',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_elektrik',
            'name': 'Elektrik ve Enerji',
            'classes': ['1. Sınıf', '2. Sınıf']
        },
        {
            'id': 'ntmyo_motorlu_araclar',
            'name': 'Motorlu Araçlar ve Ulaştırma Teknolojisi',
            'classes': ['1. Sınıf', '2. Sınıf']
        }
    ]
    
    # Örnek dersler oluştur
    courses = [
        {
            'course_id': 'NTMYO_101',
            'name': 'Temel Matematik',
            'department': 'ntmyo_el_sanatlari',
            'level': 'Lisans',
            'course_type': 'zorunlu',
            'is_laboratory': False,
            'target_class': 'El Sanatları 1. Sınıf',
            'ects': 3,
            'sections': [
                {
                    'section_id': 'NTMYO_101_01',
                    'expected_enrollment': 30,
                    'meetings_per_week': 2,
                    'duration_slots': 2,
                    'candidate_instructors': [instructor['instructor_id'] for instructor in instructors[:5]]
                }
            ]
        },
        {
            'course_id': 'NTMYO_102',
            'name': 'Temel Fizik',
            'department': 'ntmyo_el_sanatlari',
            'level': 'Lisans',
            'course_type': 'zorunlu',
            'is_laboratory': False,
            'target_class': 'El Sanatları 1. Sınıf',
            'ects': 3,
            'sections': [
                {
                    'section_id': 'NTMYO_102_01',
                    'expected_enrollment': 30,
                    'meetings_per_week': 2,
                    'duration_slots': 2,
                    'candidate_instructors': [instructor['instructor_id'] for instructor in instructors[5:10]]
                }
            ]
        },
        {
            'course_id': 'NTMYO_201',
            'name': 'El Sanatları Tasarımı',
            'department': 'ntmyo_el_sanatlari',
            'level': 'Lisans',
            'course_type': 'zorunlu',
            'is_laboratory': True,
            'target_class': 'El Sanatları 2. Sınıf',
            'ects': 4,
            'sections': [
                {
                    'section_id': 'NTMYO_201_01',
                    'expected_enrollment': 25,
                    'meetings_per_week': 3,
                    'duration_slots': 3,
                    'candidate_instructors': [instructor['instructor_id'] for instructor in instructors[10:15]]
                }
            ]
        }
    ]
    
    # Derslikler oluştur
    rooms = [
        {
            'room_id': 'NTMYO_A101',
            'name': 'A Blok 101 Derslik',
            'capacity': 40,
            'type': 'lecture',
            'building': 'A Blok',
            'campus': 'NTMYO Kampüsü',
            'equipment': ['Projeksiyon', 'Beyaz Tahta'],
            'availability_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
        },
        {
            'room_id': 'NTMYO_A102',
            'name': 'A Blok 102 Derslik',
            'capacity': 35,
            'type': 'lecture',
            'building': 'A Blok',
            'campus': 'NTMYO Kampüsü',
            'equipment': ['Projeksiyon', 'Beyaz Tahta'],
            'availability_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
        },
        {
            'room_id': 'NTMYO_LAB1',
            'name': 'Bilgisayar Laboratuvarı 1',
            'capacity': 24,
            'type': 'lab',
            'building': 'B Blok',
            'campus': 'NTMYO Kampüsü',
            'equipment': ['Bilgisayar', 'Projeksiyon', 'Network'],
            'availability_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
        },
        {
            'room_id': 'NTMYO_ATOLYE1',
            'name': 'El Sanatları Atölyesi 1',
            'capacity': 20,
            'type': 'lab',
            'building': 'C Blok',
            'campus': 'NTMYO Kampüsü',
            'equipment': ['Çalışma Masaları', 'Aletler', 'Malzemeler'],
            'availability_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
        }
    ]
    
    # Kortlar oluştur
    cohorts = [
        {
            'cohort_id': 'ntmyo_el_sanatlari_1',
            'name': 'El Sanatları 1. Sınıf',
            'size': 30,
            'level': '1. Sınıf'
        },
        {
            'cohort_id': 'ntmyo_el_sanatlari_2',
            'name': 'El Sanatları 2. Sınıf',
            'size': 25,
            'level': '2. Sınıf'
        }
    ]
    
    # Sistem verisi oluştur
    system_data = {
        'term': {
            'term_id': '2025F',
            'name': '2025 Fall',
            'start_date': '2025-09-15',
            'end_date': '2026-01-15',
            'timezone': 'Europe/Istanbul',
            'holiday_dates': ['2025-10-29', '2025-12-25'],
            'time_grid': {
                'days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                'slot_length_min': 50,
                'day_start': '09:00',
                'day_end': '17:00',
                'break_windows': [{'start': '12:00', 'end': '12:50'}]
            }
        },
        'rooms': rooms,
        'instructors': instructors,
        'departments': departments,
        'courses': courses,
        'cohorts': cohorts,
        'hard': {
            'no_overlap': True,
            'availability': True,
            'capacity': True,
            'cohort_no_conflict': True,
            'fixed_time': True,
            'fixed_room': True
        },
        'soft': {
            'instructor_preference': 5,
            'even_spread': 5,
            'capacity_oversize_penalty': 3,
            'max_consecutive_hours': 4
        },
        'policies': {
            'no_class_after': '17:00',
            'max_consecutive_hours_instructor': 3,
            'buffer_between_meetings_min': 10,
            'lunch_break_windows': [{'start': '12:00', 'end': '12:50'}],
            'travel_time_matrix': {}
        }
    }
    
    # Verileri kaydet
    with open('ntmyo_system_data.json', 'w', encoding='utf-8') as f:
        json.dump(system_data, f, ensure_ascii=False, indent=2)
    
    print(f"NTMYO verileri sisteme dönüştürüldü:")
    print(f"  - {len(instructors)} akademik personel")
    print(f"  - {len(departments)} bölüm")
    print(f"  - {len(courses)} ders")
    print(f"  - {len(rooms)} derslik")
    print(f"  - {len(cohorts)} sınıf")
    print(f"\nVeriler 'ntmyo_system_data.json' dosyasına kaydedildi.")
    
    return system_data

if __name__ == "__main__":
    print("NTMYO verilerini sisteme dönüştürme işlemi başlıyor...")
    system_data = convert_ntmyo_data_to_system_format()
    print("Dönüştürme işlemi tamamlandı!")
