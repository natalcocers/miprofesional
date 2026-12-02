// Datos de ejemplo para que la pantalla de profesionales se vea completa
// sin depender de Supabase (pedido de Natalia — la app todavía no separa
// "demo" de "producción", así que esto reemplaza directamente las queries
// en src/hooks/useProviders.ts). Cuando haya prestadores reales aprobados
// y se quiera volver a la base de datos, alcanza con revertir este archivo
// (y src/lib/mockReviews.ts, que se arma a partir de esta lista).
//
// Al menos 5 profesionales por oficio (pedido de Natalia), todos
// ubicados dentro de CABA (no GBA) para que el mapa los muestre bien.
import juanperezAvatar from "@/assets/avatars/juanperez.png";
import cerrajeraAvatar from "@/assets/avatars/cerrajera.png";
import carpinteroAvatar from "@/assets/avatars/carpintero.png";
import mariagarciaAvatar from "@/assets/avatars/mariagarcia.png";
import martincorreaAvatar from "@/assets/avatars/martincorrea.png";
import rosarioacostaAvatar from "@/assets/avatars/rosarioacosta.png";
import hernansuarezAvatar from "@/assets/avatars/hernansuarez.png";
import agustinavegaAvatar from "@/assets/avatars/agustinavega.png";
import federicotorresAvatar from "@/assets/avatars/federicotorres.png";
import antonellaruizAvatar from "@/assets/avatars/antonellaruiz.png";
import gonzalopazAvatar from "@/assets/avatars/gonzalopaz.png";
import milagrosherreraAvatar from "@/assets/avatars/milagrosherrera.png";
import ramirofloresAvatar from "@/assets/avatars/ramiroflores.png";
import candeladominguezAvatar from "@/assets/avatars/candeladominguez.png";
import brunonavarroAvatar from "@/assets/avatars/brunonavarro.png";
import delfinacamposAvatar from "@/assets/avatars/delfinacampos.png";
import lautaromoralesAvatar from "@/assets/avatars/lautaromorales.png";
import joaquinsosaAvatar from "@/assets/avatars/joaquinsosa.png";
import brendaibanezAvatar from "@/assets/avatars/brendaibanez.png";
import tomascabreraAvatar from "@/assets/avatars/tomascabrera.png";
import josefinareyesAvatar from "@/assets/avatars/josefinareyes.png";
import martingomezAvatar from "@/assets/avatars/martingomez.png";
import carolinalunaAvatar from "@/assets/avatars/carolinaluna.png";
import facundovargasAvatar from "@/assets/avatars/facundovargas.png";
import guadalupeaguirreAvatar from "@/assets/avatars/guadalupeaguirre.png";
import emilianoperaltaAvatar from "@/assets/avatars/emilianoperalta.png";
import sofiadiazAvatar from "@/assets/avatars/sofiadiaz.png";
import ignacioortizAvatar from "@/assets/avatars/ignacioortiz.png";
import abrilsilvaAvatar from "@/assets/avatars/abrilsilva.png";
import maximilianorojasAvatar from "@/assets/avatars/maximilianorojas.png";
import valentinalopezAvatar from "@/assets/avatars/valentinalopez.png";
import sofiamanzurAvatar from "@/assets/avatars/sofiamanzur.png";
import camilabenitezAvatar from "@/assets/avatars/camilabenitez.png";
import leandromedinaAvatar from "@/assets/avatars/leandromedina.png";
import julietalunaAvatar from "@/assets/avatars/julietaluna.png";
import diegomartinezAvatar from "@/assets/avatars/diegomartinez.png";
import ezequielmolinaAvatar from "@/assets/avatars/ezequielmolina.png";
import victoriacamposAvatar from "@/assets/avatars/victoriacampos.png";
import francoherreraAvatar from "@/assets/avatars/francoherrera.png";
import pauladominguezAvatar from "@/assets/avatars/pauladominguez.png";
import rociosanchezAvatar from "@/assets/avatars/rociosanchez.png";
import matiasreyesAvatar from "@/assets/avatars/matiasreyes.png";
import danielarojasAvatar from "@/assets/avatars/danielarojas.png";
import nicolasgimenezAvatar from "@/assets/avatars/nicolasgimenez.png";
import florenciaacostaAvatar from "@/assets/avatars/florenciaacosta.png";
import pabloromeroAvatar from "@/assets/avatars/pabloromero.png";
import micaelafloresAvatar from "@/assets/avatars/micaelaflores.png";
import alejandronunezAvatar from "@/assets/avatars/alejandronunez.png";
import lujanortizAvatar from "@/assets/avatars/lujanortiz.png";
import santiagomolinaAvatar from "@/assets/avatars/santiagomolina.png";
import type { ProviderListItem } from "@/types/database";

export const mockProviders: ProviderListItem[] = [
  // ── Plomería ──────────────────────────────────────────────────────
  {
    profile_id: "mock-plomeria",
    category: "hogar",
    specialties: ["plomeria"],
    bio: "Plomero matriculado, 12 años de experiencia en reparaciones y instalaciones.",
    work_zone: "Palermo, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 134,
    next_slot_label: null,
    location_lat: -34.5875,
    location_lng: -58.4205,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-plomeria", full_name: "Juan Pérez", avatar_url: juanperezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-plomeria-2",
    category: "hogar",
    specialties: ["plomeria"],
    bio: "Matriculado, especialista en destapes y pérdidas de agua.",
    work_zone: "Belgrano, CABA",
    available_now: true,
    rating_avg: 4.9,
    rating_count: 112,
    next_slot_label: null,
    location_lat: -34.5627,
    location_lng: -58.4546,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-plomeria-2", full_name: "Martín Correa", avatar_url: martincorreaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-plomeria-3",
    category: "hogar",
    specialties: ["plomeria"],
    bio: "Instalaciones y reparaciones, presupuesto sin cargo.",
    work_zone: "San Telmo, CABA",
    available_now: false,
    rating_avg: 4.5,
    rating_count: 58,
    next_slot_label: "Mañana 11:00",
    location_lat: -34.6212,
    location_lng: -58.3731,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-plomeria-3", full_name: "Rosario Acosta", avatar_url: rosarioacostaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-plomeria-4",
    category: "hogar",
    specialties: ["plomeria"],
    bio: "Urgencias las 24hs, especialista en calefones.",
    work_zone: "Villa Urquiza, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 83,
    next_slot_label: null,
    location_lat: -34.5733,
    location_lng: -58.4891,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-plomeria-4", full_name: "Hernán Suárez", avatar_url: hernansuarezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-plomeria-5",
    category: "hogar",
    specialties: ["plomeria"],
    bio: "Plomería general e instalación de sanitarios.",
    work_zone: "Caballito, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 45,
    next_slot_label: null,
    location_lat: -34.6186,
    location_lng: -58.4407,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-plomeria-5", full_name: "Agustina Vega", avatar_url: agustinavegaAvatar, identity_verified: true }
  },

  // ── Electricidad ──────────────────────────────────────────────────
  {
    profile_id: "mock-electricidad",
    category: "hogar",
    specialties: ["electricidad"],
    bio: "Electricista certificado, especialista en instalaciones domiciliarias.",
    work_zone: "Belgrano, CABA",
    available_now: false,
    rating_avg: 4.9,
    rating_count: 98,
    next_slot_label: "Mañana 9:00",
    location_lat: -34.5627,
    location_lng: -58.4546,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-electricidad", full_name: "María García", avatar_url: mariagarciaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-electricidad-2",
    category: "hogar",
    specialties: ["electricidad"],
    bio: "Instalaciones eléctricas y tableros, matriculado.",
    work_zone: "Núñez, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 67,
    next_slot_label: null,
    location_lat: -34.5445,
    location_lng: -58.4642,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-electricidad-2", full_name: "Federico Torres", avatar_url: federicotorresAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-electricidad-3",
    category: "hogar",
    specialties: ["electricidad"],
    bio: "Especialista en iluminación y cableado.",
    work_zone: "Colegiales, CABA",
    available_now: false,
    rating_avg: 4.9,
    rating_count: 95,
    next_slot_label: "Hoy 20:00",
    location_lat: -34.5748,
    location_lng: -58.4472,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-electricidad-3", full_name: "Antonella Ruiz", avatar_url: antonellaruizAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-electricidad-4",
    category: "hogar",
    specialties: ["electricidad"],
    bio: "Reparación de cortocircuitos y colocación de artefactos.",
    work_zone: "Parque Patricios, CABA",
    available_now: true,
    rating_avg: 4.5,
    rating_count: 39,
    next_slot_label: null,
    location_lat: -34.6356,
    location_lng: -58.4017,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-electricidad-4", full_name: "Gonzalo Paz", avatar_url: gonzalopazAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-electricidad-5",
    category: "hogar",
    specialties: ["electricidad"],
    bio: "Instalaciones domiciliarias y certificaciones.",
    work_zone: "Floresta, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 71,
    next_slot_label: null,
    location_lat: -34.6327,
    location_lng: -58.4823,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-electricidad-5", full_name: "Milagros Herrera", avatar_url: milagrosherreraAvatar, identity_verified: true }
  },

  // ── Gas ───────────────────────────────────────────────────────────
  {
    profile_id: "mock-gas-1",
    category: "hogar",
    specialties: ["gas"],
    bio: "Gasista matriculado, certificaciones e instalaciones.",
    work_zone: "Almagro, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 102,
    next_slot_label: null,
    location_lat: -34.6089,
    location_lng: -58.4205,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-gas-1", full_name: "Ramiro Flores", avatar_url: ramirofloresAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-gas-2",
    category: "hogar",
    specialties: ["gas"],
    bio: "Reparaciones de urgencia y detección de pérdidas.",
    work_zone: "Boedo, CABA",
    available_now: false,
    rating_avg: 4.6,
    rating_count: 54,
    next_slot_label: "Mañana 9:00",
    location_lat: -34.629,
    location_lng: -58.4178,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-gas-2", full_name: "Candela Domínguez", avatar_url: candeladominguezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-gas-3",
    category: "hogar",
    specialties: ["gas"],
    bio: "Instalación de gas natural y certificación de instalaciones.",
    work_zone: "Villa Crespo, CABA",
    available_now: true,
    rating_avg: 4.9,
    rating_count: 88,
    next_slot_label: null,
    location_lat: -34.5995,
    location_lng: -58.4395,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-gas-3", full_name: "Bruno Navarro", avatar_url: brunonavarroAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-gas-4",
    category: "hogar",
    specialties: ["gas"],
    bio: "Gasista matriculada, atiende urgencias los 7 días.",
    work_zone: "Saavedra, CABA",
    available_now: true,
    rating_avg: 4.4,
    rating_count: 27,
    next_slot_label: null,
    location_lat: -34.5538,
    location_lng: -58.4869,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-gas-4", full_name: "Delfina Campos", avatar_url: delfinacamposAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-gas-5",
    category: "hogar",
    specialties: ["gas"],
    bio: "Instalaciones de gas para hogares y comercios.",
    work_zone: "Liniers, CABA",
    available_now: false,
    rating_avg: 4.7,
    rating_count: 63,
    next_slot_label: "Lunes 14:00",
    location_lat: -34.6393,
    location_lng: -58.5243,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-gas-5", full_name: "Lautaro Morales", avatar_url: lautaromoralesAvatar, identity_verified: true }
  },

  // ── Cerrajería ────────────────────────────────────────────────────
  {
    profile_id: "mock-cerrajeria",
    category: "hogar",
    specialties: ["cerrajeria"],
    bio: "Cerrajero 24hs, aperturas y cambios de cerradura.",
    work_zone: "Flores, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 61,
    next_slot_label: null,
    location_lat: -34.6288,
    location_lng: -58.4635,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-cerrajeria", full_name: "Lucía Fernández", avatar_url: cerrajeraAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-cerrajeria-2",
    category: "hogar",
    specialties: ["cerrajeria"],
    bio: "Aperturas de puerta y cambio de cerraduras, 24hs.",
    work_zone: "Chacarita, CABA",
    available_now: true,
    rating_avg: 4.5,
    rating_count: 41,
    next_slot_label: null,
    location_lat: -34.5868,
    location_lng: -58.4536,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-cerrajeria-2", full_name: "Joaquín Sosa", avatar_url: joaquinsosaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-cerrajeria-3",
    category: "hogar",
    specialties: ["cerrajeria"],
    bio: "Duplicado de llaves y cerraduras de seguridad.",
    work_zone: "Villa del Parque, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 76,
    next_slot_label: null,
    location_lat: -34.6039,
    location_lng: -58.489,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-cerrajeria-3", full_name: "Brenda Ibáñez", avatar_url: brendaibanezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-cerrajeria-4",
    category: "hogar",
    specialties: ["cerrajeria"],
    bio: "Cerrajería general, urgencias las 24hs.",
    work_zone: "Parque Chas, CABA",
    available_now: false,
    rating_avg: 4.6,
    rating_count: 52,
    next_slot_label: "Hoy 19:00",
    location_lat: -34.5908,
    location_lng: -58.476,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-cerrajeria-4", full_name: "Tomás Cabrera", avatar_url: tomascabreraAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-cerrajeria-5",
    category: "hogar",
    specialties: ["cerrajeria"],
    bio: "Especialista en cerraduras electrónicas y de seguridad.",
    work_zone: "Mataderos, CABA",
    available_now: true,
    rating_avg: 4.9,
    rating_count: 60,
    next_slot_label: null,
    location_lat: -34.6587,
    location_lng: -58.5133,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-cerrajeria-5", full_name: "Josefina Reyes", avatar_url: josefinareyesAvatar, identity_verified: true }
  },

  // ── Pintura ───────────────────────────────────────────────────────
  {
    profile_id: "mock-pintura",
    category: "hogar",
    specialties: ["pintura"],
    bio: "Pintor de interiores y exteriores, trabajos prolijos y presupuesto claro.",
    work_zone: "Villa Urquiza, CABA",
    available_now: false,
    rating_avg: 4.5,
    rating_count: 42,
    next_slot_label: "Hoy 18:00",
    location_lat: -34.5733,
    location_lng: -58.4891,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-pintura", full_name: "Martín Gómez", avatar_url: martingomezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-pintura-2",
    category: "hogar",
    specialties: ["pintura"],
    bio: "Pintura de interiores, trabajos prolijos.",
    work_zone: "Recoleta, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 48,
    next_slot_label: null,
    location_lat: -34.5895,
    location_lng: -58.3927,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-pintura-2", full_name: "Carolina Luna", avatar_url: carolinalunaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-pintura-3",
    category: "hogar",
    specialties: ["pintura"],
    bio: "Pintura de exteriores e impermeabilización.",
    work_zone: "Palermo, CABA",
    available_now: false,
    rating_avg: 4.4,
    rating_count: 33,
    next_slot_label: "Mañana 10:00",
    location_lat: -34.5875,
    location_lng: -58.4205,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-pintura-3", full_name: "Facundo Vargas", avatar_url: facundovargasAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-pintura-4",
    category: "hogar",
    specialties: ["pintura"],
    bio: "Pintura de departamentos, presupuesto sin cargo.",
    work_zone: "Núñez, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 70,
    next_slot_label: null,
    location_lat: -34.5445,
    location_lng: -58.4642,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-pintura-4", full_name: "Guadalupe Aguirre", avatar_url: guadalupeaguirreAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-pintura-5",
    category: "hogar",
    specialties: ["pintura"],
    bio: "Interiores y exteriores, trabajo prolijo y rápido.",
    work_zone: "Boedo, CABA",
    available_now: true,
    rating_avg: 4.5,
    rating_count: 44,
    next_slot_label: null,
    location_lat: -34.629,
    location_lng: -58.4178,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-pintura-5", full_name: "Emiliano Peralta", avatar_url: emilianoperaltaAvatar, identity_verified: true }
  },

  // ── Carpintería ───────────────────────────────────────────────────
  {
    profile_id: "mock-carpintero-2",
    category: "hogar",
    specialties: ["carpinteria"],
    bio: "Carpintero, muebles a medida y reparaciones.",
    work_zone: "San Telmo, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 76,
    next_slot_label: null,
    location_lat: -34.6037,
    location_lng: -58.3816,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-carpintero-2", full_name: "Carlos Rodríguez", avatar_url: carpinteroAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-carpinteria",
    category: "hogar",
    specialties: ["carpinteria"],
    bio: "Carpintero, muebles a medida y reparaciones.",
    work_zone: "Recoleta, CABA",
    available_now: true,
    rating_avg: 4.9,
    rating_count: 88,
    next_slot_label: null,
    location_lat: -34.5895,
    location_lng: -58.3927,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-carpinteria", full_name: "Sofía Díaz", avatar_url: sofiadiazAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-carpinteria-3",
    category: "hogar",
    specialties: ["carpinteria"],
    bio: "Muebles a medida y restauración de muebles antiguos.",
    work_zone: "Villa Crespo, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 58,
    next_slot_label: null,
    location_lat: -34.5995,
    location_lng: -58.4395,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-carpinteria-3", full_name: "Ignacio Ortiz", avatar_url: ignacioortizAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-carpinteria-4",
    category: "hogar",
    specialties: ["carpinteria"],
    bio: "Reparación de puertas, ventanas y placares.",
    work_zone: "Caballito, CABA",
    available_now: false,
    rating_avg: 4.9,
    rating_count: 82,
    next_slot_label: "Hoy 17:00",
    location_lat: -34.6186,
    location_lng: -58.4407,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-carpinteria-4", full_name: "Abril Silva", avatar_url: abrilsilvaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-carpinteria-5",
    category: "hogar",
    specialties: ["carpinteria"],
    bio: "Carpintería general, muebles y arreglos.",
    work_zone: "Floresta, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 47,
    next_slot_label: null,
    location_lat: -34.6327,
    location_lng: -58.4823,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-carpinteria-5", full_name: "Maximiliano Rojas", avatar_url: maximilianorojasAvatar, identity_verified: true }
  },

  // ── Limpieza ──────────────────────────────────────────────────────
  {
    profile_id: "mock-limpieza",
    category: "hogar",
    specialties: ["limpieza"],
    bio: "Limpieza de casas y departamentos, fin de obra y mantenimiento.",
    work_zone: "Almagro, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 110,
    next_slot_label: null,
    location_lat: -34.6089,
    location_lng: -58.4205,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-limpieza", full_name: "Valentina López", avatar_url: valentinalopezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-limpieza-2",
    category: "hogar",
    specialties: ["limpieza"],
    bio: "Limpieza de hogares y oficinas, profunda y de mantenimiento.",
    work_zone: "Parque Chas, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 91,
    next_slot_label: null,
    location_lat: -34.5908,
    location_lng: -58.476,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-limpieza-2", full_name: "Sofía Manzur", avatar_url: sofiamanzurAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-limpieza-3",
    category: "hogar",
    specialties: ["limpieza"],
    bio: "Limpieza de departamentos y fin de obra.",
    work_zone: "Villa del Parque, CABA",
    available_now: false,
    rating_avg: 4.6,
    rating_count: 55,
    next_slot_label: "Mañana 8:00",
    location_lat: -34.6039,
    location_lng: -58.489,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-limpieza-3", full_name: "Camila Benítez", avatar_url: camilabenitezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-limpieza-4",
    category: "hogar",
    specialties: ["limpieza"],
    bio: "Limpieza general, incluye lavado de vidrios.",
    work_zone: "Saavedra, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 63,
    next_slot_label: null,
    location_lat: -34.5538,
    location_lng: -58.4869,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-limpieza-4", full_name: "Leandro Medina", avatar_url: leandromedinaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-limpieza-5",
    category: "hogar",
    specialties: ["limpieza"],
    bio: "Limpieza profunda de casas y departamentos.",
    work_zone: "Floresta, CABA",
    available_now: true,
    rating_avg: 4.9,
    rating_count: 104,
    next_slot_label: null,
    location_lat: -34.6327,
    location_lng: -58.4823,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-limpieza-5", full_name: "Julieta Luna", avatar_url: julietalunaAvatar, identity_verified: true }
  },

  // ── Jardinería ────────────────────────────────────────────────────
  {
    profile_id: "mock-jardinero",
    category: "hogar",
    specialties: ["jardinero"],
    bio: "Mantenimiento de jardines, poda y diseño de espacios verdes.",
    work_zone: "Palermo, CABA",
    available_now: false,
    rating_avg: 4.7,
    rating_count: 54,
    next_slot_label: "Lunes 10:00",
    location_lat: -34.5875,
    location_lng: -58.4205,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-jardinero", full_name: "Diego Martínez", avatar_url: diegomartinezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-jardinero-2",
    category: "hogar",
    specialties: ["jardinero"],
    bio: "Mantenimiento de jardines y poda de árboles.",
    work_zone: "Núñez, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 58,
    next_slot_label: null,
    location_lat: -34.5445,
    location_lng: -58.4642,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-jardinero-2", full_name: "Ezequiel Molina", avatar_url: ezequielmolinaAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-jardinero-3",
    category: "hogar",
    specialties: ["jardinero"],
    bio: "Diseño de espacios verdes y armado de huertas.",
    work_zone: "Belgrano, CABA",
    available_now: false,
    rating_avg: 4.5,
    rating_count: 36,
    next_slot_label: "Lunes 9:00",
    location_lat: -34.5627,
    location_lng: -58.4546,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-jardinero-3", full_name: "Victoria Campos", avatar_url: victoriacamposAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-jardinero-4",
    category: "hogar",
    specialties: ["jardinero"],
    bio: "Jardinería general, poda y mantenimiento de césped.",
    work_zone: "Villa Urquiza, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 71,
    next_slot_label: null,
    location_lat: -34.5733,
    location_lng: -58.4891,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-jardinero-4", full_name: "Franco Herrera", avatar_url: francoherreraAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-jardinero-5",
    category: "hogar",
    specialties: ["jardinero"],
    bio: "Mantenimiento de jardines y plantas de interior.",
    work_zone: "Colegiales, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 49,
    next_slot_label: null,
    location_lat: -34.5748,
    location_lng: -58.4472,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-jardinero-5", full_name: "Paula Domínguez", avatar_url: pauladominguezAvatar, identity_verified: true }
  },

  // ── Piletas ───────────────────────────────────────────────────────
  {
    profile_id: "mock-piletero",
    category: "hogar",
    specialties: ["piletero"],
    bio: "Mantenimiento de piletas, apertura y cierre de temporada.",
    work_zone: "Belgrano, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 37,
    next_slot_label: null,
    location_lat: -34.5627,
    location_lng: -58.4546,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-piletero", full_name: "Rocío Sánchez", avatar_url: rociosanchezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-piletero-2",
    category: "hogar",
    specialties: ["piletero"],
    bio: "Mantenimiento de piletas, limpieza y tratamiento químico.",
    work_zone: "Villa del Parque, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 44,
    next_slot_label: null,
    location_lat: -34.6039,
    location_lng: -58.489,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-piletero-2", full_name: "Matías Reyes", avatar_url: matiasreyesAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-piletero-3",
    category: "hogar",
    specialties: ["piletero"],
    bio: "Apertura y cierre de temporada, reparación de bombas.",
    work_zone: "Floresta, CABA",
    available_now: false,
    rating_avg: 4.5,
    rating_count: 31,
    next_slot_label: "Hoy 16:00",
    location_lat: -34.6327,
    location_lng: -58.4823,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-piletero-3", full_name: "Daniela Rojas", avatar_url: danielarojasAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-piletero-4",
    category: "hogar",
    specialties: ["piletero"],
    bio: "Mantenimiento de piletas residenciales.",
    work_zone: "Caballito, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 38,
    next_slot_label: null,
    location_lat: -34.6186,
    location_lng: -58.4407,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-piletero-4", full_name: "Nicolás Giménez", avatar_url: nicolasgimenezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-piletero-5",
    category: "hogar",
    specialties: ["piletero"],
    bio: "Limpieza y mantenimiento de piletas todo el año.",
    work_zone: "Parque Chas, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 52,
    next_slot_label: null,
    location_lat: -34.5908,
    location_lng: -58.476,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-piletero-5", full_name: "Florencia Acosta", avatar_url: florenciaacostaAvatar, identity_verified: true }
  },

  // ── Reparaciones (técnico) ────────────────────────────────────────
  {
    profile_id: "mock-tecnico",
    category: "hogar",
    specialties: ["tecnico"],
    bio: "Técnico en electrodomésticos, reparación e instalación.",
    work_zone: "Almagro, CABA",
    available_now: true,
    rating_avg: 4.8,
    rating_count: 72,
    next_slot_label: null,
    location_lat: -34.6158,
    location_lng: -58.4333,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-tecnico", full_name: "Pablo Romero", avatar_url: pabloromeroAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-tecnico-2",
    category: "hogar",
    specialties: ["tecnico"],
    bio: "Reparación de heladeras y lavarropas.",
    work_zone: "Villa Crespo, CABA",
    available_now: true,
    rating_avg: 4.7,
    rating_count: 66,
    next_slot_label: null,
    location_lat: -34.5995,
    location_lng: -58.4395,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-tecnico-2", full_name: "Micaela Flores", avatar_url: micaelafloresAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-tecnico-3",
    category: "hogar",
    specialties: ["tecnico"],
    bio: "Técnico en electrodomésticos, instalación y reparación.",
    work_zone: "San Telmo, CABA",
    available_now: false,
    rating_avg: 4.5,
    rating_count: 42,
    next_slot_label: "Mañana 13:00",
    location_lat: -34.6212,
    location_lng: -58.3731,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-tecnico-3", full_name: "Alejandro Núñez", avatar_url: alejandronunezAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-tecnico-4",
    category: "hogar",
    specialties: ["tecnico"],
    bio: "Reparación de aires acondicionados y electrodomésticos.",
    work_zone: "Recoleta, CABA",
    available_now: true,
    rating_avg: 4.9,
    rating_count: 89,
    next_slot_label: null,
    location_lat: -34.5895,
    location_lng: -58.3927,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-tecnico-4", full_name: "Luján Ortiz", avatar_url: lujanortizAvatar, identity_verified: true }
  },
  {
    profile_id: "mock-tecnico-5",
    category: "hogar",
    specialties: ["tecnico"],
    bio: "Técnico multimarca, reparación a domicilio.",
    work_zone: "Mataderos, CABA",
    available_now: true,
    rating_avg: 4.6,
    rating_count: 57,
    next_slot_label: null,
    location_lat: -34.6587,
    location_lng: -58.5133,
    created_at: "",
    updated_at: "",
    profile: { id: "mock-tecnico-5", full_name: "Santiago Molina", avatar_url: santiagomolinaAvatar, identity_verified: true }
  }
];
