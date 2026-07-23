import LoginApi from "../../../api/LoginApi";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "../../../support/data/users";

describe("API - Autenticação (Login)", () => {
  const loginApi = new LoginApi();

  const loginResponseSuccess = "Login realizado com sucesso";
  const loginResponseInvalidCredentials = "Email e/ou senha inválidos";

  it("realiza login com credenciais válidas", () => {
    const email = ADMIN_EMAIL;
    const password = ADMIN_PASSWORD;

    loginApi.login(email, password).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.message).to.eq(loginResponseSuccess);
      expect(response.body.authorization).to.match(/^Bearer /);
    });
  });

  it("rejeita login com senha inválida", () => {
    const email = ADMIN_EMAIL;
    const password = "senha_incorreta";

    loginApi
      .login(email, password, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
        expect(response.body.message).to.eq(loginResponseInvalidCredentials);
        expect(response.body.authorization).to.be.undefined;
      });
  });

  it("rejeita login com e-mail inválido", () => {
    const email = "naoexiste@qa.com";
    const password = ADMIN_PASSWORD;

    loginApi
      .login(email, password, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
        expect(response.body.message).to.eq(loginResponseInvalidCredentials);
        expect(response.body.authorization).to.be.undefined;
      });
  });

  it("rejeita login sem e-mail", () => {
    const password = ADMIN_PASSWORD;

    loginApi
      .loginWithBody({ password }, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.authorization).to.be.undefined;
      });
  });

  it("rejeita login sem senha", () => {
    const email = ADMIN_EMAIL;

    loginApi
      .loginWithBody({ email }, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.authorization).to.be.undefined;
      });
  });

  it("rejeita login sem e-mail e senha", () => {
    loginApi.loginWithBody({}, { failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.authorization).to.be.undefined;
    });
  });
});
