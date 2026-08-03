import {
  reactExtension,
  useApplyAttributeChange,
  BlockStack,
  Select,
  TextField,
  Banner,
  useTranslate,
} from "@shopify/ui-extensions-react/checkout";
import { useState, useCallback } from "react";

export default reactExtension("purchase.checkout.block.render", () => (
  <ProfileCapture />
));

// Lista genérica de opções — no projeto real isso vinha de um metafield
// de definição, mas aqui está fixo para simplificar o exemplo.
const PROFESSION_OPTIONS = [
  { value: "designer", label: "Designer" },
  { value: "developer", label: "Desenvolvedor(a)" },
  { value: "marketing", label: "Marketing" },
  { value: "other", label: "Outro" },
];

function ProfileCapture() {
  const translate = useTranslate();
  const applyAttributeChange = useApplyAttributeChange();

  const [profession, setProfession] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Regra de negócio central: "specialty" só é obrigatório para
  // certas profissões. Isso espelha o mesmo tipo de dependência
  // condicional entre campos que existe em formulários reais de
  // checkout — e é justamente onde bugs de "valor antigo preso"
  // costumam aparecer se o estado não for limpo ao trocar de opção.
  const requiresSpecialty = profession === "designer" || profession === "developer";

  const handleProfessionChange = useCallback(
    async (value: string) => {
      setProfession(value);
      setError(null);

      // Ponto crítico: ao trocar para uma profissão que não exige
      // especialidade, o atributo antigo precisa ser explicitamente
      // limpo — do contrário o valor anterior persiste no pedido.
      const stillRequires = value === "designer" || value === "developer";
      if (!stillRequires) {
        setSpecialty("");
        await applyAttributeChange({
          type: "updateAttribute",
          key: "specialty",
          value: "",
        });
      }

      const result = await applyAttributeChange({
        type: "updateAttribute",
        key: "profession",
        value,
      });

      if (result.type === "error") {
        setError(result.message);
      }
    },
    [applyAttributeChange]
  );

  const handleSpecialtyChange = useCallback(
    async (value: string) => {
      setSpecialty(value);
      const result = await applyAttributeChange({
        type: "updateAttribute",
        key: "specialty",
        value,
      });
      if (result.type === "error") {
        setError(result.message);
      }
    },
    [applyAttributeChange]
  );

  return (
    <BlockStack border="base" padding="base" cornerRadius="base">
      <Select
        label={translate("professionLabel")}
        value={profession}
        onChange={handleProfessionChange}
        options={PROFESSION_OPTIONS}
      />

      {requiresSpecialty && (
        <TextField
          label={translate("specialtyLabel")}
          value={specialty}
          onChange={handleSpecialtyChange}
        />
      )}

      {error && <Banner status="critical">{error}</Banner>}
    </BlockStack>
  );
}
