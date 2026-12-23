export function formaterPrix(montant, devise = 'TND') {
  return `${Number(montant).toFixed(2).replace('.', ',')} ${devise}`
}