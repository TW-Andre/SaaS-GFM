export function getFriendlyErrorMessage(err: any): string {
  const message = err?.message || '';
  const code = err?.code || '';

  // 1. Violação de Unicidade (Duplicação)
  if (code === '23505' || message.includes('vehicles_plate_key')) {
    return 'Esta placa já está cadastrada no sistema.';
  }
  
  if (code === '23505' || message.includes('companies_cnpj_key')) {
    return 'Este CNPJ já está cadastrado.';
  }

  // 2. Violação de Chave Estrangeira (Referência não encontrada)
  if (code === '23503' || message.includes('foreign key constraint')) {
    return 'O registro vinculado não existe mais (ex: o veículo pode ter sido deletado).';
  }

  // 3. Erros de Autenticação do Supabase
  if (message.includes('User already registered')) {
    return 'Este e-mail já está em uso.';
  }
  
  if (message.includes('Invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }

  // Fallback genérico
  return message || 'Ocorreu um erro inesperado. Tente novamente.';
}