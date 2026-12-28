it('AC-TASK-04: completing a mission shows its reward and closes it', () => {
  cy.createUser().then((user) => {
    cy.createMission(user, { title: 'Travel', xpReward: 10, coinReward: 0 });
    cy.visitAs(user, '/tasks');
  });

  cy.contains('[role=listitem]', 'Travel').as('mission');
  cy.get('@mission').find('[aria-label=Complete]').click();
  cy.contains('button', 'Complete Task').click();

  // The task card behind the modal also shows rewards
  cy.contains('.reward-modal', 'Task Completed!').within(() => {
    cy.contains('.reward-item', 'XP').should('contain', '+10');
    cy.contains('.reward-item', 'Coins').should('contain', '+0');
    cy.contains('button', 'Continue').click();
  });

  cy.location('pathname').should('eq', '/tasks');
  cy.get('@mission').find('[aria-label=Complete]').should('not.exist');
});
