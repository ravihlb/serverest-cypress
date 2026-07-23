import LoginApi from "../../api/LoginApi";
import UsersApi from "../../api/UsersApi";
import { buildAdminPayload } from "../data/users";

export function createAdminUser(overrides = {}) {
  const usersApi = new UsersApi();
  const adminUser = buildAdminPayload(overrides);

  return usersApi.create(adminUser).then((response) => {
    expect(response.status).to.eq(201);
    return adminUser;
  });
}

export function loginAsAdmin(overrides = {}) {
  const loginApi = new LoginApi();

  return createAdminUser(overrides).then((adminUser) =>
    loginApi.login(adminUser.email, adminUser.password).then((loginResponse) => ({
      adminUser,
      token: loginResponse.body.authorization,
      loginResponse,
    })),
  );
}
