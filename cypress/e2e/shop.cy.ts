it('AC-SHOP-03: I buy an item with my coins and equip it', () => {
  cy.createUser().then((user) => {
    cy.createMission(user, { title: 'Save', xpReward: 1, coinReward: 50 }).then(
      (id) => cy.completeTask(user, id),
    );
    cy.visitAs(user, '/shop');
  });
  cy.contains('.wallet-display', '50 coins').should('be.visible');

  cy.contains('.equipment-card', 'Focus Stone')
    .contains('button', 'Purchase')
    .click();
  cy.contains('.wallet-display', /^\s*0 coins/).should('be.visible');
  cy.contains('.equipment-card', 'Focus Stone').should('not.exist');

  cy.contains('a', 'My Inventory').click();
  cy.contains('.equipment-card', 'Focus Stone').as('item');
  cy.get('@item').contains('button', 'Equip').click();
  cy.get('@item').contains('button', 'Unequip').should('be.visible');
});
