import { ServiceError } from "../../src/services/ServiceError.js";

test("usa mensagem padrão quando o erro não possui body", () => {
  const error = new ServiceError(500);

  expect(error).toBeInstanceOf(Error);
  expect(error.message).toBe("Service error");
  expect(error.statusCode).toBe(500);
  expect(error.body).toBeUndefined();
});
