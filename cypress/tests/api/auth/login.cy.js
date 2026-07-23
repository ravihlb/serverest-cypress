import LoginApi from "../../../api/LoginApi";
import { DEFAULT_PASSWORD } from "../../../support/data/users";
import { createAdminUser } from "../../../support/helpers/admin-helper";

describe("API - Autenticação (Login)", () => {
  const loginApi = new LoginApi();

  const loginResponseSuccess = "Login realizado com sucesso";
  const loginResponseInvalidCredentials = "Email e/ou senha inválidos";

  it("realiza login com credenciais válidas", () => {
    createAdminUser().then((adminUser) => {
      loginApi.login(adminUser.email, adminUser.password).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.message).to.eq(loginResponseSuccess);
        expect(response.body.authorization).to.match(/^Bearer /);
      });
    });
  });

  it("rejeita login com senha inválida", () => {
    createAdminUser().then((adminUser) => {
      loginApi
        .login(adminUser.email, "senha_incorreta", { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(401);
          expect(response.body.message).to.eq(loginResponseInvalidCredentials);
          expect(response.body.authorization).to.be.undefined;
        });
    });
  });

  it("rejeita login com e-mail inválido", () => {
    loginApi
      .login("naoexiste@qa.com", DEFAULT_PASSWORD, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(401);
        expect(response.body.message).to.eq(loginResponseInvalidCredentials);
        expect(response.body.authorization).to.be.undefined;
      });
  });

  it("rejeita login sem e-mail", () => {
    loginApi
      .loginWithBody({ password: DEFAULT_PASSWORD }, { failOnStatusCode: false })
      .then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.authorization).to.be.undefined;
      });
  });

  it("rejeita login sem senha", () => {
    createAdminUser().then((adminUser) => {
      loginApi
        .loginWithBody({ email: adminUser.email }, { failOnStatusCode: false })
        .then((response) => {
          expect(response.status).to.eq(400);
          expect(response.body.authorization).to.be.undefined;
        });
    });
  });

  it("rejeita login sem e-mail e senha", () => {
    loginApi.loginWithBody({}, { failOnStatusCode: false }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.authorization).to.be.undefined;
    });
  });
});
