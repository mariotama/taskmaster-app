export default () => {
  // Pact sends usage statistics unless told not to
  process.env.PACT_DO_NOT_TRACK = 'true';
};
