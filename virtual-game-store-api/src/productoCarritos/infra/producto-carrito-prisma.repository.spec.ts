jest.mock('../../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { PrismaService } from '../../prisma/prisma.service';
import { ProductoCarritoPrismaRepository } from './producto-carrito-prisma.repository';

describe('ProductoCarritoPrismaRepository', () => {
  it('uses PrismaService as the runtime injection token', () => {
    expect(
      Reflect.getMetadata('design:paramtypes', ProductoCarritoPrismaRepository),
    ).toEqual([PrismaService]);
  });

  it('waits for the delete and reports whether a cart line existed', async () => {
    const deleteMany = jest.fn().mockResolvedValue({ count: 1 });
    const prisma = {
      productoCarrito: { deleteMany },
    } as unknown as PrismaService;
    const repository = new ProductoCarritoPrismaRepository(prisma);

    await expect(repository.eliminarProductoCarrito(7)).resolves.toBe(true);
    expect(deleteMany).toHaveBeenCalledWith({
      where: { idProductoCarrito: 7 },
    });

    deleteMany.mockResolvedValue({ count: 0 });
    await expect(repository.eliminarProductoCarrito(7)).resolves.toBe(false);
  });
});
