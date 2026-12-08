import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("RegistroDiplomaDigitalModule", (m) => {
  const registro = m.contract("RegistroDiplomaDigital");
  return { registro };
});