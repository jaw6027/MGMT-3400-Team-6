const form = document.querySelector('#scenario');
const clicks = document.querySelector('#clicks');
const rate = document.querySelector('#rate');
const purchases = document.querySelector('#purchases');
const orderValue = document.querySelector('#order-value');
const commission = document.querySelector('#commission');
const sponsorship = document.querySelector('#sponsorship');
const error = document.querySelector('#error');

const purchasesLabel = document.querySelector('#purchases-label');
const purchasesResult = document.querySelector('#purchases-result');
const salesResult = document.querySelector('#sales-result');
const commissionResult = document.querySelector('#commission-result');
const commissionDetail = document.querySelector('#commission-detail');
const sponsorshipResult = document.querySelector('#sponsorship-result');

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const count = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 8 });
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumSignificantDigits: 4,
});

function validate(input, message, additionalCheck = true) {
  const valid = input.validity.valid && additionalCheck;
  if (valid) {
    input.removeAttribute('aria-invalid');
    return '';
  }
  input.setAttribute('aria-invalid', 'true');
  return message;
}

function updateResults() {
  const byRate = form.elements.mode.value === 'rate';
  rate.disabled = !byRate;
  purchases.disabled = byRate;
  document.querySelector('#rate-field').hidden = !byRate;
  document.querySelector('#purchases-field').hidden = byRate;

  const clickCount = clicks.valueAsNumber;
  const purchaseCount = purchases.valueAsNumber;
  const clickError = validate(clicks, 'Enter a non-negative whole number of affiliate clicks.',
    Number.isSafeInteger(clickCount));
  const purchaseError = byRate
    ? validate(rate, 'Enter a conversion rate from 0 to 100%.')
    : validate(purchases, 'Enter a whole purchase count from zero up to the number of clicks.',
      Number.isSafeInteger(purchaseCount) && (clickError || purchaseCount <= clickCount));
  const orderError = validate(orderValue, 'Enter an average order value of zero or more, in dollars and cents.');
  const commissionError = validate(commission, 'Enter a commission rate from 0 to 100%.');
  const sponsorshipError = validate(sponsorship, 'Enter sponsorship income of zero or more, in dollars and cents.');

  const conversions = byRate ? clickCount * (rate.valueAsNumber / 100) : purchaseCount;
  const sales = conversions * orderValue.valueAsNumber;
  const earnings = sales * (commission.valueAsNumber / 100);
  const affiliateError = clickError || purchaseError || orderError || commissionError
    || (!Number.isFinite(sales) || !Number.isFinite(earnings) ? 'Enter smaller values to calculate affiliate results.' : '');

  error.textContent = [affiliateError, sponsorshipError].filter(Boolean).join(' ');
  error.hidden = !error.textContent;

  purchasesLabel.textContent = byRate ? 'Expected purchases' : 'Entered purchases';
  purchasesResult.textContent = affiliateError ? '—' : count.format(conversions);
  salesResult.textContent = affiliateError ? '—' : dollars.format(sales);
  commissionResult.textContent = affiliateError ? '—' : dollars.format(earnings);
  sponsorshipResult.textContent = sponsorshipError ? '—' : dollars.format(sponsorship.valueAsNumber || 0);

  if (affiliateError) {
    commissionDetail.textContent = 'Check the affiliate inputs to see an estimate.';
  } else if (conversions === 0) {
    commissionDetail.textContent = 'Zero purchases yield zero affiliate commission.';
  } else {
    commissionDetail.textContent = `${percent.format(commission.valueAsNumber / 100)} of ${dollars.format(sales)} in estimated retailer sales.`;
  }
}

form.addEventListener('input', updateResults);
form.addEventListener('submit', (event) => event.preventDefault());
document.querySelector('#reset').addEventListener('click', () => {
  form.reset();
  updateResults();
});
updateResults();
