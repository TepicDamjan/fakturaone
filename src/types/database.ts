export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export type Database = {
    public: {
        Tables: {
            brojaci_dokumenata: {
                Row: {
                    firma_id: string;
                    tip_dokumenta: "faktura" | "predracun" | "otpremnica" | "kreditna_nota" | "avansna";
                    godina: number;
                    sledeci: number;
                };
                Insert: {
                    firma_id: string;
                    tip_dokumenta: "faktura" | "predracun" | "otpremnica" | "kreditna_nota" | "avansna";
                    godina: number;
                    sledeci?: number;
                };
                Update: {
                    firma_id?: string;
                    tip_dokumenta?: "faktura" | "predracun" | "otpremnica" | "kreditna_nota" | "avansna";
                    godina?: number;
                    sledeci?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "brojaci_dokumenata_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    },
                ];
            };
            klijenti: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    naziv: string;
                    pib: string | null;
                    maticni_broj: string | null;
                    email: string | null;
                    telefon: string | null;
                    ulica: string | null;
                    grad: string | null;
                    postanski_broj: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    naziv: string;
                    pib?: string | null;
                    maticni_broj?: string | null;
                    email?: string | null;
                    telefon?: string | null;
                    ulica?: string | null;
                    grad?: string | null;
                    postanski_broj?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    naziv?: string;
                    pib?: string | null;
                    maticni_broj?: string | null;
                    email?: string | null;
                    telefon?: string | null;
                    ulica?: string | null;
                    grad?: string | null;
                    postanski_broj?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "klijenti_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "klijenti_user_id_fkey";
                        columns: ["user_id"];
                        referencedRelation: "users";
                        referencedColumns: ["id"];
                    }
                ];
            };
            fakture: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    klijent_id: string | null;
                    broj: string;
                    referenca: string | null;
                    datum_izdavanja: string | null;
                    datum_placanja: string | null;
                    napomene: string | null;
                    pdv_procenat: number;
                    popust: number;
                    status: Database["public"]["Enums"]["faktura_status"];
                    tip_dokumenta: Database["public"]["Enums"]["tip_dokumenta"];
                    nacin_transporta: string | null;
                    adresa_dostave: string | null;
                    registracija_vozila: string | null;
                    vozac: string | null;
                    izvor_dokument_id: string | null;
                    pdv_oslobodjenje_napomena: string | null;
                    placeno_iznos: number;
                    posljednji_podsjetnik_at: string | null;
                    posljednji_podsjetnik_vrsta: string | null;
                    created_at: string;
                    updated_at: string;
                    javni_token: string | null;
                    pregledano_at: string | null;
                    pregledano_posljednji_at: string | null;
                    pregledano_puta: number;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    klijent_id?: string | null;
                    broj: string;
                    referenca?: string | null;
                    datum_izdavanja?: string | null;
                    datum_placanja?: string | null;
                    napomene?: string | null;
                    pdv_procenat?: number;
                    popust?: number;
                    status?: Database["public"]["Enums"]["faktura_status"];
                    tip_dokumenta?: Database["public"]["Enums"]["tip_dokumenta"];
                    nacin_transporta?: string | null;
                    adresa_dostave?: string | null;
                    registracija_vozila?: string | null;
                    vozac?: string | null;
                    izvor_dokument_id?: string | null;
                    pdv_oslobodjenje_napomena?: string | null;
                    placeno_iznos?: number;
                    posljednji_podsjetnik_at?: string | null;
                    posljednji_podsjetnik_vrsta?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    javni_token?: string | null;
                    pregledano_at?: string | null;
                    pregledano_posljednji_at?: string | null;
                    pregledano_puta?: number;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    klijent_id?: string | null;
                    broj?: string;
                    referenca?: string | null;
                    datum_izdavanja?: string | null;
                    datum_placanja?: string | null;
                    napomene?: string | null;
                    pdv_procenat?: number;
                    popust?: number;
                    status?: Database["public"]["Enums"]["faktura_status"];
                    tip_dokumenta?: Database["public"]["Enums"]["tip_dokumenta"];
                    nacin_transporta?: string | null;
                    adresa_dostave?: string | null;
                    registracija_vozila?: string | null;
                    vozac?: string | null;
                    izvor_dokument_id?: string | null;
                    pdv_oslobodjenje_napomena?: string | null;
                    placeno_iznos?: number;
                    posljednji_podsjetnik_at?: string | null;
                    posljednji_podsjetnik_vrsta?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    javni_token?: string | null;
                    pregledano_at?: string | null;
                    pregledano_posljednji_at?: string | null;
                    pregledano_puta?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "fakture_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "fakture_izvor_dokument_id_fkey";
                        columns: ["izvor_dokument_id"];
                        referencedRelation: "fakture";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "fakture_klijent_id_fkey";
                        columns: ["klijent_id"];
                        referencedRelation: "klijenti";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "fakture_user_id_fkey";
                        columns: ["user_id"];
                        referencedRelation: "users";
                        referencedColumns: ["id"];
                    }
                ];
            };
            firma: {
                Row: {
                    id: string;
                    user_id: string;
                    naziv: string;
                    pib: string | null;
                    maticni_broj: string | null;
                    adresa: string | null;
                    grad: string | null;
                    postanski_broj: string | null;
                    email: string | null;
                    telefon: string | null;
                    valuta: string;
                    pdv_procenat: number;
                    rok_placanja_dana: number;
                    logo_url: string | null;
                    podsjetnici_ukljuceni: boolean;
                    podsjetnik_dana_prije: number;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    naziv?: string;
                    pib?: string | null;
                    maticni_broj?: string | null;
                    adresa?: string | null;
                    grad?: string | null;
                    postanski_broj?: string | null;
                    email?: string | null;
                    telefon?: string | null;
                    valuta?: string;
                    pdv_procenat?: number;
                    rok_placanja_dana?: number;
                    logo_url?: string | null;
                    podsjetnici_ukljuceni?: boolean;
                    podsjetnik_dana_prije?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    naziv?: string;
                    pib?: string | null;
                    maticni_broj?: string | null;
                    adresa?: string | null;
                    grad?: string | null;
                    postanski_broj?: string | null;
                    email?: string | null;
                    telefon?: string | null;
                    valuta?: string;
                    pdv_procenat?: number;
                    rok_placanja_dana?: number;
                    logo_url?: string | null;
                    podsjetnici_ukljuceni?: boolean;
                    podsjetnik_dana_prije?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "firma_user_id_fkey";
                        columns: ["user_id"];
                        referencedRelation: "users";
                        referencedColumns: ["id"];
                    }
                ];
            };
            bankovni_racuni: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    naziv_banke: string;
                    broj_racuna: string;
                    na_ime: string | null;
                    swift: string | null;
                    je_podrazumevani: boolean;
                    redosled: number;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    naziv_banke: string;
                    broj_racuna: string;
                    na_ime?: string | null;
                    swift?: string | null;
                    je_podrazumevani?: boolean;
                    redosled?: number;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    naziv_banke?: string;
                    broj_racuna?: string;
                    na_ime?: string | null;
                    swift?: string | null;
                    je_podrazumevani?: boolean;
                    redosled?: number;
                    created_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "bankovni_racuni_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "bankovni_racuni_user_id_fkey";
                        columns: ["user_id"];
                        referencedRelation: "users";
                        referencedColumns: ["id"];
                    }
                ];
            };
            proizvodi: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    naziv: string;
                    opis: string | null;
                    jedinica: string;
                    cena: number;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    naziv: string;
                    opis?: string | null;
                    jedinica?: string;
                    cena?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    naziv?: string;
                    opis?: string | null;
                    jedinica?: string;
                    cena?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "proizvodi_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    },
                ];
            };
            pretplate: {
                Row: {
                    id: string;
                    user_id: string;
                    plan: Database["public"]["Enums"]["plan_tier"];
                    status: Database["public"]["Enums"]["subscription_status"];
                    trial_ends_at: string | null;
                    current_period_end: string | null;
                    freemius_license_id: string | null;
                    freemius_user_id: string | null;
                    freemius_plan_id: string | null;
                    freemius_subscription_id: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    plan?: Database["public"]["Enums"]["plan_tier"];
                    status?: Database["public"]["Enums"]["subscription_status"];
                    trial_ends_at?: string | null;
                    current_period_end?: string | null;
                    freemius_license_id?: string | null;
                    freemius_user_id?: string | null;
                    freemius_plan_id?: string | null;
                    freemius_subscription_id?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    plan?: Database["public"]["Enums"]["plan_tier"];
                    status?: Database["public"]["Enums"]["subscription_status"];
                    trial_ends_at?: string | null;
                    current_period_end?: string | null;
                    freemius_license_id?: string | null;
                    freemius_user_id?: string | null;
                    freemius_plan_id?: string | null;
                    freemius_subscription_id?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "pretplate_user_id_fkey";
                        columns: ["user_id"];
                        referencedRelation: "users";
                        referencedColumns: ["id"];
                    }
                ];
            };
            stavke_fakture: {
                Row: {
                    id: string;
                    faktura_id: string;
                    naziv: string;
                    opis: string | null;
                    kolicina: number;
                    cena: number;
                    jedinica: string;
                    redosled: number;
                    pdv_procenat: number | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    faktura_id: string;
                    naziv: string;
                    opis?: string | null;
                    kolicina?: number;
                    cena?: number;
                    jedinica?: string;
                    redosled?: number;
                    pdv_procenat?: number | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    faktura_id?: string;
                    naziv?: string;
                    opis?: string | null;
                    kolicina?: number;
                    cena?: number;
                    jedinica?: string;
                    redosled?: number;
                    pdv_procenat?: number | null;
                    created_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "stavke_fakture_faktura_id_fkey";
                        columns: ["faktura_id"];
                        referencedRelation: "fakture";
                        referencedColumns: ["id"];
                    }
                ];
            };
            dokument_sabloni: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    naziv: string;
                    tip_dokumenta: Database["public"]["Enums"]["tip_dokumenta"];
                    klijent_id: string | null;
                    referenca: string | null;
                    napomene: string | null;
                    pdv_procenat: number;
                    popust: number;
                    stavke: Json;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    naziv: string;
                    tip_dokumenta?: Database["public"]["Enums"]["tip_dokumenta"];
                    klijent_id?: string | null;
                    referenca?: string | null;
                    napomene?: string | null;
                    pdv_procenat?: number;
                    popust?: number;
                    stavke?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    naziv?: string;
                    tip_dokumenta?: Database["public"]["Enums"]["tip_dokumenta"];
                    klijent_id?: string | null;
                    referenca?: string | null;
                    napomene?: string | null;
                    pdv_procenat?: number;
                    popust?: number;
                    stavke?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "dokument_sabloni_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    }
                ];
            };
            ponavljajuce_fakture: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    klijent_id: string;
                    naziv: string;
                    referenca: string | null;
                    napomene: string | null;
                    pdv_procenat: number;
                    popust: number;
                    stavke: Json;
                    frekvencija: string;
                    rok_placanja_dana: number;
                    sljedeci_datum: string;
                    aktivan: boolean;
                    zadnji_faktura_id: string | null;
                    posalji_email: boolean;
                    zavrsni_datum: string | null;
                    max_ponavljanja: number | null;
                    broj_generisanih: number;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    klijent_id: string;
                    naziv: string;
                    referenca?: string | null;
                    napomene?: string | null;
                    pdv_procenat?: number;
                    popust?: number;
                    stavke?: Json;
                    frekvencija: string;
                    rok_placanja_dana?: number;
                    sljedeci_datum: string;
                    aktivan?: boolean;
                    zadnji_faktura_id?: string | null;
                    posalji_email?: boolean;
                    zavrsni_datum?: string | null;
                    max_ponavljanja?: number | null;
                    broj_generisanih?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    klijent_id?: string;
                    naziv?: string;
                    referenca?: string | null;
                    napomene?: string | null;
                    pdv_procenat?: number;
                    popust?: number;
                    stavke?: Json;
                    frekvencija?: string;
                    rok_placanja_dana?: number;
                    sljedeci_datum?: string;
                    aktivan?: boolean;
                    zadnji_faktura_id?: string | null;
                    posalji_email?: boolean;
                    zavrsni_datum?: string | null;
                    max_ponavljanja?: number | null;
                    broj_generisanih?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "ponavljajuce_fakture_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    }
                ];
            };
            uplate: {
                Row: {
                    id: string;
                    user_id: string;
                    firma_id: string;
                    faktura_id: string;
                    iznos: number;
                    datum: string;
                    nacin: string;
                    napomena: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    firma_id: string;
                    faktura_id: string;
                    iznos: number;
                    datum?: string;
                    nacin?: string;
                    napomena?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    firma_id?: string;
                    faktura_id?: string;
                    iznos?: number;
                    datum?: string;
                    nacin?: string;
                    napomena?: string | null;
                    created_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "uplate_faktura_id_fkey";
                        columns: ["faktura_id"];
                        referencedRelation: "fakture";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "uplate_firma_id_fkey";
                        columns: ["firma_id"];
                        referencedRelation: "firma";
                        referencedColumns: ["id"];
                    }
                ];
            };
        };
        Views: {
            fakture_lista: {
                Row: {
                    id: string | null;
                    user_id: string | null;
                    firma_id: string | null;
                    broj: string | null;
                    tip_dokumenta: Database["public"]["Enums"]["tip_dokumenta"] | null;
                    klijent_naziv: string | null;
                    klijent_email: string | null;
                    datum_izdavanja: string | null;
                    datum_placanja: string | null;
                    status: Database["public"]["Enums"]["faktura_status"] | null;
                    placeno_iznos: number | null;
                    iznos: number | null;
                    osnovica: number | null;
                    pdv_iznos: number | null;
                    popust: number | null;
                };
                Relationships: [];
            };
        };
        Functions: {
            oznaci_dospjele_fakture: {
                Args: Record<PropertyKey, never>;
                Returns: number;
            };
            oznaci_dospjele_fakture_sve: {
                Args: Record<PropertyKey, never>;
                Returns: number;
            };
            sledeci_broj_dokumenta: {
                Args: {
                    p_firma_id: string;
                    p_tip: "faktura" | "predracun" | "otpremnica" | "kreditna_nota" | "avansna";
                };
                Returns: string;
            };
            sledeci_broj_dokumenta_servis: {
                Args: {
                    p_firma_id: string;
                    p_tip: "faktura" | "predracun" | "otpremnica" | "kreditna_nota" | "avansna";
                };
                Returns: string;
            };
            evidentiraj_uplatu: {
                Args: {
                    p_faktura_id: string;
                    p_iznos: number;
                    p_datum?: string;
                    p_nacin?: string;
                    p_napomena?: string | null;
                };
                Returns: {
                    placeno_iznos: number;
                    preostalo: number;
                    status: Database["public"]["Enums"]["faktura_status"];
                }[];
            };
            obrisi_uplatu: {
                Args: { p_uplata_id: string };
                Returns: {
                    placeno_iznos: number;
                    preostalo: number;
                    status: Database["public"]["Enums"]["faktura_status"];
                }[];
            };
            zabiljezi_pregled_javnog_linka: {
                Args: { p_token: string };
                Returns: undefined;
            };
            user_id_by_email: {
                Args: { p_email: string };
                Returns: string | null;
            };
        };
        Enums: {
            faktura_status: "nacrt" | "na_cekanju" | "placeno" | "kasni";
            tip_dokumenta: "faktura" | "predracun" | "otpremnica" | "kreditna_nota" | "avansna";
            plan_tier: "starter" | "professional" | "business" | "enterprise";
            subscription_status: "trialing" | "active" | "past_due" | "canceled" | "expired";
        };
        CompositeTypes: Record<string, never>;
    };
};
