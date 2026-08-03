# Checkout UI Extension — Captura de Perfil (exemplo)

Extensão de checkout do Shopify que coleta um campo condicional (especialidade)
que só aparece dependendo da resposta de outro campo (profissão), gravando os
valores como atributos do pedido via `useApplyAttributeChange`.

## Decisão técnica em destaque

O ponto mais delicado desse tipo de formulário é **limpar o estado dependente
quando a condição deixa de ser satisfeita**. Se o usuário seleciona
"Desenvolvedor" (que exige especialidade), preenche o campo, e depois volta
para "Marketing" (que não exige), o atributo `specialty` precisa ser
explicitamente resetado — do contrário o valor antigo fica "grudado" no
pedido mesmo com o campo escondido na UI. Isso é tratado em
`handleProfessionChange`, resetando o estado local **e** disparando um
`updateAttribute` com valor vazio antes de aplicar a nova profissão.

## Rodando localmente

```bash
npm install
shopify app dev
```

Requer uma app Shopify de desenvolvimento configurada e uma loja de teste.
