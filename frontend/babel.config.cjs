function viteEnvToProcessEnv({ types: t }) {
  return {
    visitor: {
      MemberExpression(path) {
        const { object, property } = path.node;
        const isImportMeta =
          t.isMetaProperty(object) && object.meta.name === 'import' && object.property.name === 'meta';
        if (isImportMeta && t.isIdentifier(property, { name: 'env' })) {
          path.replaceWith(t.memberExpression(t.identifier('process'), t.identifier('env')));
        }
      },
    },
  };
}

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [viteEnvToProcessEnv],
};
