# ⚡ ELETRICISTA PRO AI — PWA

Plataforma web progressiva (PWA) inteligente de aprendizagem, projetos, montagem de quadros elétricos (QDC), dimensionamento técnico conforme ABNT NBR 5410, diagnóstico guiado seguro (NR-10) e orçamentos profissionais.

## Módulos Implementados (12/12)

1. **Escola de Elétrica**: 6 módulos progressivos (Fundamentos, Materiais, Instalações, Proteção, Projetos e Diagnóstico), ilustrações vetoriais SVG, glossário didático, questionário, exercício simulado e progresso em XP.
2. **Montagem & Simulador de Quadro (QDC)**:
   - Representação Visual DIN interativa com zoom e clique em cada componente.
   - Diagrama Unifilar técnico.
   - Diagrama Multifilar (Fase, Neutro e Terra individualizados).
   - Inspetor didático de componentes e lista de materiais exportável para orçamento.
3. **Calculadoras Técnicas (ABNT NBR 5410)**:
   - Dimensionamento de Cabos e Disjuntores (corrente de projeto, fatores de temperatura Tabela 40, agrupamento Tabela 42, capacidade de condução Tabela 36, seção mínima Tabela 47, queda de tensão ≤ 4% e coordenação `Ib ≤ In ≤ Iz`).
   - Lei de Ohm, Potência e Consumo Mensal (kWh / R$).
   - Demanda Residencial e divisão sugerida de circuitos.
   - Taxa de Ocupação de Eletrodutos (53% / 31% / 40%).
4. **Assistente de Diagnóstico Elétrico**: Investigação em 4 etapas com alertas críticos de risco de incêndio/choque e diferenciação rigorosa entre verificações seguras sem energia e medições restritas a profissional autorizado NR-10.
5. **Simulador de Instalações**: Modo Aprendiz (com dicas) e Modo Desafio (avaliação final) com detecção de erros conceituais, ausência de DR/terra e subdimensionamento.
6. **Orçamentos Profissionais**: Modelos prontos, cadastro livre de preços reais da região (sem inventar preços), cálculo de margem/sinal/saldo, impressão/PDF, compartilhamento no WhatsApp e conversão em Ordem de Serviço.
7. **Biblioteca de Materiais**: Catálogo em 12 categorias com especificações, notas normativas, preço editável pelo usuário e botão direto para orçamento.
8. **Ferramentas de Teste & Simulador de Multímetro**: Simulador interativo com seletor rotativo (`V~`, `V=`, `Ω`, Continuidade, `A~`) e catálogo de instrumentos/EPIs NR-10.
9. **Plantas Elétricas**: Editor interativo de cômodos em SVG com posicionamento de pontos de luz, interruptores, TUGs e TUEs + lista de materiais automática.
10. **Consultor de Normas & Segurança**: Biblioteca de referências (ABNT NBR 5410, NR-10, NBR 14136, NBR 5419, concessionárias) e checklist interativo de desenergização NR-10.
11. **Professor IA**: Respostas didáticas estruturadas em 7 blocos com diagramas SVG + inspeção visual guiada de fotos (com aviso obrigatório de que foto não substitui inspeção presencial).
12. **Meus Serviços**: CRM de clientes, Ordens de Serviço com checklist técnico e painel de faturamento/despesas/lucro.

## Stack Técnica

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide React
- **PWA**: `vite-plugin-pwa` (Manifesto, ícones PNG 192/512, Service Worker offline-first)
- **Banco de Dados & Auth**: Supabase PostgreSQL com Row Level Security (RLS) + fallback transparente em `localStorage` para uso offline imediato
- **Hospedagem**: Cloudflare Pages
- **Testes**: Vitest (`src/lib/electrical.test.ts`)

## Como Rodar Localmente

```bash
npm install
cp .env.example .env
# Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env
npm run dev
```

### Testes e Build de Produção

```bash
npm test
npm run build
```

## Banco de Dados (Supabase)

O schema completo com 9 tabelas (`profiles`, `learning_progress`, `clients`, `quotes`, `service_orders`, `panel_projects`, `floor_plans`, `diagnostic_sessions`, `custom_materials`) e políticas RLS restritas a `TO authenticated` está em:

```
supabase/migrations/001_initial_schema.sql
```

## Itens Opcionais / Evoluções Futuras

- **Integração com LLM externo (opcional)**: O motor de Diagnóstico e o Professor IA funcionam 100% gratuitamente e offline com base determinística e estruturada. Caso deseje conectar uma API de IA generativa futuramente, recomenda-se fazê-lo via Supabase Edge Function (nunca expondo chaves de API no frontend).
