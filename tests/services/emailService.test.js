import { jest } from "@jest/globals";

const sendMail = jest.fn();
const createTransport = jest.fn(() => ({ sendMail }));

jest.unstable_mockModule("nodemailer", () => ({
  default: { createTransport },
}));

const { enviarEmailConvite, enviarEmailReenvioConvite } = await import(
  "../../src/services/emailService.js"
);

describe("emailService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("envia convite para professor", async () => {
    sendMail.mockResolvedValue({ messageId: "mail-1" });

    await expect(
      enviarEmailConvite("ana@example.com", "Ana", "token-1", "PROFESSOR"),
    ).resolves.toEqual({ success: true, messageId: "mail-1" });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "ana@example.com",
        subject: "Complete seu cadastro - Catch Word",
        html: expect.stringContaining("professor(a)"),
      }),
    );
  });

  test("envia convite para aluno", async () => {
    sendMail.mockResolvedValue({ messageId: "mail-2" });

    await expect(
      enviarEmailConvite("aluno@example.com", "Aluno", "token-2", "ALUNO"),
    ).resolves.toEqual({ success: true, messageId: "mail-2" });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ html: expect.stringContaining("aluno(a)") }),
    );
  });

  test("propaga falha do SMTP", async () => {
    const error = new Error("SMTP unavailable");
    sendMail.mockRejectedValue(error);

    await expect(
      enviarEmailConvite("ana@example.com", "Ana", "token-3", "PROFESSOR"),
    ).rejects.toBe(error);
  });

  test("reenvia convite usando o mesmo fluxo", async () => {
    sendMail.mockResolvedValue({ messageId: "mail-4" });

    await expect(
      enviarEmailReenvioConvite("ana@example.com", "Ana", "token-4", "ALUNO"),
    ).resolves.toEqual({ success: true, messageId: "mail-4" });
    expect(sendMail).toHaveBeenCalledTimes(1);
  });
});
