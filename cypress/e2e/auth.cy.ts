import { newUser } from '../support/e2e';

it('AC-AUTH-01: registering takes me to my dashboard', () => {
  const user = newUser();

  cy.visit('/auth/register');
  cy.get('#username').type(user.username);
  cy.get('#email').type(user.email);
  cy.get('#password').type(user.password);
  cy.contains('button', 'Create Account').click();

  cy.location('pathname').should('eq', '/dashboard');
  cy.contains('h1', `Welcome back, ${user.username}!`).should('be.visible');
});

it('AC-AUTH-06: I log in with my email and password', () => {
  cy.intercept('POST', '**/auth/login').as('login');

  cy.createUser().then((user) => {
    cy.visit('/auth/login');
    cy.get('#email').type(user.email);
    cy.get('#password').type(user.password);
    cy.contains('button', 'Login').click();

    // The form sends nothing else, such as the old username
    cy.wait('@login')
      .its('request.body')
      .should('deep.equal', { email: user.email, password: user.password });
    cy.location('pathname').should('eq', '/dashboard');
  });
});
