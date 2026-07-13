exports.parseDonation = async (text) => {
    return {
      provider: 'ollama',
      message: 'Ollama provider is ready.',
      input: text,
    };
};