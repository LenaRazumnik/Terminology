#!/usr/bin/env python3
"""
Convert Allegro Glossary CSV to Terminologue JSON format
"""

import csv
import json
import sys
from datetime import datetime

def parse_csv_to_terminologue(csv_file_path, output_json_path):
    """
    Convert Allegro CSV glossary to Terminologue JSON format
    """
    entries = []
    entry_id_counter = 1
    
    # Language mapping - CSV column names to language codes
    # Note: Some column names have newlines, so we strip them
    lang_mapping = {
        'pl Term1': 'pl',
        'en-US Term1': 'en',
        'zh-Hans Term1\n': 'zh',
        'cs Term1\n': 'cs',
        'sk Term1\n': 'sk',
        'uk Term1\n': 'uk',
        'DEDE': 'de',
        'sl Term1': 'sl',
        'hu Term1\n': 'hu',
        'hr Term1': 'hr'
    }
    
    with open(csv_file_path, 'r', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        
        for row in reader:
            # Skip empty rows
            if not any(row.values()):
                continue
            
            # Create entry structure
            entry = {
                "cStatus": "0",  # Not checked
                "pStatus": "1",  # Publishable
                "dateStamp": datetime.now().strftime("%Y-%m-%d"),
                "tod": "",
                "domains": [],
                "desigs": [],
                "intros": {},
                "definitions": [],
                "examples": [],
                "collections": []
            }
            
            # Add domain if "Where used" field has content
            if row.get('Where used', '').strip():
                domain = row['Where used'].strip()
                entry["domains"].append(f"$DOMAIN[{domain}]")
            
            # Process terms for each language
            term_id = 1
            for csv_col, lang_code in lang_mapping.items():
                term_text = row.get(csv_col, '').strip()
                
                if term_text:
                    # Create term designation
                    desig = {
                        "term": {
                            "lang": lang_code,
                            "wording": term_text,
                            "annots": [],
                            "inflects": [],
                            "id": str(term_id)
                        },
                        "accept": None,
                        "clarif": "",
                        "sources": [],
                        "nonessential": "0"
                    }
                    
                    entry["desigs"].append(desig)
                    term_id += 1
                
                # Initialize intro for this language
                entry["intros"][lang_code] = ""
            
            # Add comments as definition if present
            comments = row.get('Comments \n', '').strip()
            komentarze = row.get('Komentarze', '').strip()
            
            definition_text = comments or komentarze
            if definition_text:
                definition = {
                    "texts": {},
                    "sources": [],
                    "domains": [],
                    "nonessential": "0"
                }
                
                # Add definition for all languages (mainly in English)
                for lang_code in lang_mapping.values():
                    definition["texts"][lang_code] = definition_text if lang_code == "en" else ""
                
                entry["definitions"].append(definition)
            
            # Only add entry if it has at least one term
            if entry["desigs"]:
                entries.append(entry)
    
    # Write to JSON file
    with open(output_json_path, 'w', encoding='utf-8') as jsonfile:
        json.dump(entries, jsonfile, ensure_ascii=False, indent=2)
    
    print(f"Conversion complete!")
    print(f"Total entries created: {len(entries)}")
    print(f"Output saved to: {output_json_path}")

if __name__ == "__main__":
    csv_file = "/Users/lena.razumnik/Terminology/ALLEGRO Glossary [legacy].xlsx - Allegro glossary master.csv"
    output_file = "/Users/lena.razumnik/Terminology/allegro_glossary_terminologue.json"
    
    try:
        parse_csv_to_terminologue(csv_file, output_file)
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)
