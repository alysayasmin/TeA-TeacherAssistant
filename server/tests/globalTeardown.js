'use strict';

module.exports = async () => {
  if (globalThis.__TEA_MONGO__) await globalThis.__TEA_MONGO__.stop();
};
