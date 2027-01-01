import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PaymentDetails from '../../components/payments/PaymentDetails';
import usePaymentsStore from '../../store/customer/payments/paymentsStore';

export default function CustomerPaymentDetails() {
  const { id } = useParams();
  const { payment, isLoadingPayment, fetchPaymentById } = usePaymentsStore();

  useEffect(() => { fetchPaymentById(id); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return <PaymentDetails payment={payment} isLoading={isLoadingPayment} backTo="/dashboard/payments" />;
}
