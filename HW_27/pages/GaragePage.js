class GaragePage {
  constructor(page) {
    this.page = page;
    this.addCarButton = page.getByRole('button', { name: /add car/i });
    this.brandSelect = page.locator('#addCarBrand');
    this.modelSelect = page.locator('#addCarModel');
    this.mileageInput = page.locator('#addCarMileage');
    this.submitCarButton = page.getByRole('dialog').getByRole('button', { name: /add/i });
  }

  async open() {
    await this.page.goto('/panel/garage');
  }

  async addCar(brandLabel, modelLabel, mileage) {
    await this.addCarButton.click();
    if (brandLabel) {
      await this.brandSelect.selectOption({ label: brandLabel });
    }
    if (modelLabel) {
      await this.modelSelect.selectOption({ label: modelLabel });
    }
    await this.mileageInput.fill(String(mileage));
    await this.submitCarButton.click();
  }

  carItemByText(text) {
    return this.page.locator('.car-item').filter({ hasText: text });
  }
}

module.exports = { GaragePage };