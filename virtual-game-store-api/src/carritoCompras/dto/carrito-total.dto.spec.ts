import { validate } from 'class-validator';
import { ActualizarCarritoDto } from './actualizar-carrito';
import { AnadirCarritoDto } from './añadir-carrito';

describe('carrito total validation', () => {
  it('accepts a numeric total when creating a cart', async () => {
    const dto = Object.assign(new AnadirCarritoDto(), {
      idUsuario: 7,
      total: 0,
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('accepts a numeric total when updating a cart', async () => {
    const dto = Object.assign(new ActualizarCarritoDto(), { total: 19.99 });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects a string total', async () => {
    const dto = Object.assign(new AnadirCarritoDto(), {
      idUsuario: 7,
      total: '0',
    });

    await expect(validate(dto)).resolves.not.toHaveLength(0);
  });
});
