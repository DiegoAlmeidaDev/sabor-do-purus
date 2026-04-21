import { FormaPagamento } from '../models/Venda';

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatarData(isoString: string): string {
  const data = new Date(isoString);
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export function formatarHora(isoString: string): string {
  const data = new Date(isoString);
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

export function formatarDataHora(isoString: string): string {
  return `${formatarData(isoString)} ${formatarHora(isoString)}`;
}

export function formatarFormaPagamento(forma: FormaPagamento): string {
  const mapa: Record<FormaPagamento, string> = {
    dinheiro: 'Dinheiro',
    pix: 'PIX',
    debito: 'Debito',
    credito: 'Credito',
  };
  return mapa[forma];
}
