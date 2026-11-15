import { jest } from "@jest/globals";

export const request = {
  body: { value: "body" },
  params: { id: "1" },
  query: { page: "1" },
  usuario: { id: 2 },
};

export const response = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

export const assertSuccess = async (controller, serviceMethod, expectedStatus) => {
  const resultado = { success: true };
  serviceMethod.mockResolvedValue(resultado);
  const res = response();

  await controller(request, res);

  expect(serviceMethod).toHaveBeenCalledWith(request);
  expect(res.status).toHaveBeenCalledWith(expectedStatus);
  expect(res.json).toHaveBeenCalledWith(resultado);
};

export const assertUnexpectedError = async (controller, serviceMethod) => {
  serviceMethod.mockRejectedValue(new Error("unexpected error"));
  const res = response();

  await controller(request, res);

  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({ error: expect.any(String) }),
  );
};

export const assertServiceError = async (controller, serviceMethod) => {
  const error = {
    statusCode: 422,
    body: { error: "Dados inválidos" },
  };
  serviceMethod.mockRejectedValue(error);
  const res = response();

  await controller(request, res);

  expect(res.status).toHaveBeenCalledWith(422);
  expect(res.json).toHaveBeenCalledWith(error.body);
};
