import type { LucideIcon } from "lucide-react";
import {
  BookOpen, Brain, BriefcaseBusiness, Calendar, ChartColumn, ClipboardList, Eye, Gift, Globe, History,
  Magnet, Mail, Map as MapIcon, Megaphone, MessageCircleMore, MousePointer2, Network, Palette, PenLine, Puzzle,
  Rocket, SearchCheck, Sparkle, Tag, Terminal, TrendingUp, UserSearch, Users, Video, Workflow,
} from "lucide-react";

export type Skill = { name: string; does: string; Icon: LucideIcon; bg: string; fg: string; cue: string };
export type Team = { id: string; title: string; line: string; skills: Skill[] };

// cue: palavra do guião em que o ícone entra
const s = (name: string, does: string, Icon: LucideIcon, bg: string, fg: string, cue: string): Skill => ({ name, does, Icon, bg, fg, cue });

export const TEAMS: Team[] = [
  { id: "design", title: "Design", line: "Páginas com aspeto profissional", skills: [
    s("UI UX Pro Max", "Dá um ar profissional às páginas", Puzzle, "#6D3FF5", "#FFFFFF", "Dá"),
    s("Taste", "Tira o aspeto genérico de IA", Palette, "#EA4B2C", "#FFFFFF", "tira"),
    s("Impeccable", "Aponta o que está fraco", SearchCheck, "#1E1F22", "#FFFFFF", "aponta"),
    s("Frontend Design", "Constrói os ecrãs", Terminal, "#141618", "#46D17F", "constrói"),
    s("Diagram Design", "Desenha diagramas limpos", Workflow, "#C6EBB0", "#23542A", "desenha"),
    s("Archify", "Transforma planos em mapas", MapIcon, "#F4B4D0", "#8A2558", "transforma"),
  ]},
  { id: "marketing", title: "Marketing", line: "Escreve e cria contigo", skills: [
    s("Copywriting", "Escreve os textos das páginas", PenLine, "#111A2E", "#FFFFFF", "Escreve"),
    s("Social", "Cria conteúdo para as redes", Megaphone, "#C3E1F6", "#155A8A", "cria"),
    s("Content Strategy", "Decide o que publicar primeiro", Calendar, "#F1DDB8", "#7A5314", "decide"),
    s("Marketing Psychology", "Usa a psicologia a teu favor", Brain, "#CBDDFB", "#2450A8", "usa"),
    s("Ad Creative", "Encontra ideias para anúncios", Sparkle, "#151515", "#F0603A", "encontra"),
    s("Video", "Ajuda a criar vídeos", Video, "#FFFFFF", "#1C7FD0", "ajuda-te"),
  ]},
  { id: "estrategia", title: "Estratégia", line: "Pensa no negócio antes de publicar", skills: [
    s("Offers", "Melhora a tua oferta", Gift, "#23924E", "#FFFFFF", "Melhora"),
    s("Pricing", "Define os preços", Tag, "#121212", "#FFFFFF", "define"),
    s("Marketing Plan", "Monta o plano completo", ClipboardList, "#C5E3F8", "#1A5480", "monta"),
    s("Product Marketing", "Guarda o contexto do negócio", BookOpen, "#F5CBB8", "#8E3B1D", "guarda"),
    s("Launch", "Prepara o lançamento", Rocket, "#FBE08A", "#6B4E06", "prepara"),
    s("Marketing Council", "Simula um conselho de especialistas", Users, "#DDD0FA", "#5A35B0", "simula"),
  ]},
  { id: "pesquisa", title: "Pesquisa", line: "O trabalho de detetive", skills: [
    s("Customer Research", "Organiza o que os clientes dizem", MessageCircleMore, "#F9D5BF", "#A2431B", "Organiza"),
    s("Competitor Profiling", "Estuda a concorrência", Eye, "#1C1D20", "#FFFFFF", "estuda"),
    s("Reverse Engineer Marketing", "Percebe como outros cresceram", History, "#EA4B2C", "#FFFFFF", "percebe"),
    s("Last 30 Days", "Mostra as tendências do mês", TrendingUp, "#17181A", "#F0603A", "mostra"),
    s("Agent Reach", "Lê X, Reddit e YouTube", Globe, "#BFE7EC", "#0F6674", "lê"),
    s("Graphify", "Transforma ficheiros num mapa", Network, "#DEDFE1", "#26282C", "transforma"),
  ]},
  { id: "funil", title: "Funil", line: "Do comentário até à venda", skills: [
    s("Lead Magnets", "Cria o material gratuito", Magnet, "#EA4B2C", "#FFFFFF", "Cria"),
    s("CRO", "Melhora a página", MousePointer2, "#FBDD8C", "#6B4E06", "melhora"),
    s("Emails", "Escreve as sequências de email", Mail, "#CBE5F9", "#1C5F99", "escreve"),
    s("Sales Enablement", "Responde às objeções", BriefcaseBusiness, "#33221A", "#EDB662", "responde"),
    s("Prospecting", "Encontra novos clientes", UserSearch, "#23924E", "#FFFFFF", "encontra"),
    s("Analytics", "Mede os resultados", ChartColumn, "#6D3FF5", "#FFFFFF", "mede"),
  ]},
];
export const ALL = TEAMS.flatMap((t) => t.skills);
