import * as React from 'npm:react@18.3.1';
import { Body, Container, Head, Heading, Html, Link, Preview, Text } from 'npm:@react-email/components@0.0.22';
import type { TemplateEntry } from './registry.ts';

const money = (cents: number, currency = 'EUR') => new Intl.NumberFormat('lv-LV', { style: 'currency', currency }).format((cents || 0) / 100);
const Email = ({ order = {}, stage = 'paid' }: { order?: any; stage?: string }) => (
  <Html lang="lv"><Head /><Preview>{stage === 'paid' ? 'Apmaksāts' : 'Jauns'} pasūtījums {order.order_number}</Preview>
    <Body style={{ backgroundColor: '#ffffff', color: '#222222', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ maxWidth: '650px', padding: '24px' }}>
        <Heading style={{ color: '#94732b', fontSize: '22px' }}>{stage === 'paid' ? 'Jauns apmaksāts pasūtījums' : 'Jauns pasūtījums — gaida apmaksu'}</Heading>
        <Text>Pasūtījums: <strong>{order.order_number}</strong></Text>
        <Text>Klients: {order.customer_name || '—'}<br />Uzņēmums: {order.company_name || '—'}<br />E-pasts: {order.customer_email || '—'}<br />Tālrunis: {order.customer_phone || '—'}</Text>
        {(order.order_items || []).map((item: any, index: number) => <React.Fragment key={index}>
          <Text><strong>{item.product_name}</strong><br />{item.quantity} × {money(item.unit_price_cents, order.currency)} = {money(item.total_price_cents, order.currency)}{item.notes ? <><br />Vēlmes: {item.notes}</> : null}{item.custom_text ? <><br />Apdrukas teksts: {item.custom_text}</> : null}</Text>
        </React.Fragment>)}
        <Text>Kopā: <strong>{money(order.total_cents, order.currency)}</strong><br />Piegāde: {order.shipping_method || '—'} {money(order.shipping_cents, order.currency)}<br />{[order.shipping_address, order.shipping_city, order.shipping_postal_code, order.shipping_country].filter(Boolean).join(', ')}</Text>
        {order.notes ? <Text style={{ whiteSpace: 'pre-wrap' }}>Klienta piezīmes:<br />{order.notes}</Text> : null}
        <Text><Link href={`https://luxurychocolate.lv/admin`}>Atvērt administratora pasūtījumus</Link></Text>
        <Text>Pasūtījuma logo, faili un vizualizācija pieejami administratora pasūtījumu skatā. Izgatavošana un piegāde pēc vienošanās.</Text>
      </Container>
    </Body>
  </Html>
);
const base = { component: Email, subject: (data: any) => `${data.stage === 'paid' ? 'Apmaksāts' : 'Jauns'} pasūtījums ${data.order?.order_number || ''} — Luxury Chocolate` };
export const infoTemplate = { ...base, displayName: 'Pasūtījums uzņēmumam', to: 'info@luxurychocolate.lv' } satisfies TemplateEntry;
export const ilzeTemplate = { ...base, displayName: 'Pasūtījums Ilzei', to: 'ilze.eisaka@gmail.com' } satisfies TemplateEntry;