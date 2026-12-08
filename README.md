# Triagem HRK · Pré-triagem veterinária

Sistema de pré-triagem para clínicas veterinárias de cães e gatos, com landing page e demo funcional.

O tutor responde um formulário curto antes da consulta. O sistema cruza sintomas, raça, idade, porte e histórico, classifica a urgência num semáforo e entrega ao veterinário as hipóteses para investigar, cada uma com o motivo, exames sugeridos e perguntas para a consulta.

> **Apoio ao veterinário, não diagnóstico.** O tutor vê só a orientação de urgência. As hipóteses aparecem apenas no painel da clínica. A base clínica desta demo é ilustrativa e deve ser revisada pelo veterinário responsável antes de qualquer uso real.

![Painel do consultório](docs/shot-consultorio.jpg)

## O que a demo faz

- **Tutor** (`#tutor`): formulário em 4 passos (pet, sintomas, histórico, revisão). Cada sintoma recebe duração e intensidade. Ao lado, a tela do celular do tutor mostra só o semáforo e a orientação.
- **Consultório** (`#consultorio`): fila do dia ordenada por urgência e chegada, indicadores, ficha com semáforo e motivos, hipóteses com compatibilidade relativa, relato do tutor, histórico e anotações. O veterinário pode reclassificar a urgência e mudar o status (aguardando, em atendimento, atendido).
- **Base clínica** (`#base`): raças de cães e gatos e as predisposições que o motor usa.

![Formulário do tutor](docs/shot-tutor.jpg)
![Base clínica](docs/shot-base.jpg)

## Como o motor funciona

`assets/js/engine.js` é um sistema de pontuação explicável, sem caixa-preta:

1. Cada condição da base tem pesos por sintoma. A pontuação considera a intensidade relatada e quanto do quadro a condição explica.
2. Fatores ajustam a pontuação: evolução aguda ou crônica, faixa etária, porte, predisposição da raça, histórico e vacinação. Condições que não se aplicam (ex.: piometra em fêmea castrada) são descartadas.
3. As 5 hipóteses principais viram uma compatibilidade relativa (soma 100%).
4. O semáforo combina sinais de alerta (ex.: dificuldade para respirar, gato macho com esforço para urinar, filhote não vacinado com diarreia com sangue) com a urgência típica da hipótese principal.

Cada fator que mexe na pontuação vira um motivo legível no painel do veterinário.

## Como rodar

O projeto usa módulos ES, então precisa de um servidor local (abrir o arquivo direto não funciona):

```bash
npx serve .          # ou: python3 -m http.server
```

Os dados são de exemplo (uma clínica fictícia). O que você fizer fica salvo só no seu navegador, e "Reiniciar demo" volta ao estado inicial.

### Testes

```bash
npm test
```

Casos clínicos de referência com o `node:test` nativo (Node 20+), sem dependências. Rodam no GitHub Actions a cada push e pull request.

## Estrutura

```
index.html              landing page e casca do app
assets/css/styles.css   estilos
assets/js/data.js       base clínica: sintomas, condições, raças, urgência
assets/js/engine.js     motor de triagem
assets/js/store.js      estado e pacientes de exemplo (localStorage)
assets/js/app.js        abas, rotas por hash e animações
assets/js/views/        telas: tutor, consultório e base clínica
tests/                  testes do motor
```

## Versionamento

- `main`: versão publicada (GitHub Pages)
- `develop`: integração
- `feat/*`, `fix/*`: uma branch por funcionalidade, integrada com merge `--no-ff`
- Mensagens no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat`, `fix`, `test`, `docs`, `ci`, `chore`)

## Tecnologia

HTML, CSS e JavaScript puro, sem dependências. Fontes do Google Fonts (Archivo, Inter e IBM Plex Mono).

---

Feito por [HRK Soluções](https://instagram.com/hrksolucoes) · sistemas sob medida para pequenos negócios.
