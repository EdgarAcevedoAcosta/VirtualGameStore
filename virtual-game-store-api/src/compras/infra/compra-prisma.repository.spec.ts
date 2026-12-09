jest.mock('../../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { CrearCompraDatos } from '../dto/crear-compra';
import { CompraPrismaRepository } from './compra-prisma.repository';

describe('CompraPrismaRepository', () => {
  it('uses PrismaService as the runtime injection token', () => {
    expect(
      Reflect.getMetadata('design:paramtypes', CompraPrismaRepository),
    ).toEqual([PrismaService]);
  });

  const datos: CrearCompraDatos = {
    idUsuario: 1,
    idDireccion: 2,
    fecha: new Date('2026-12-06T00:00:00.000Z'),
    total: 999,
    estado: 'pendiente',
    idCarrito: 3,
  };
  const tx = {
    carritoCompra: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    direccion: { findFirst: jest.fn() },
    producto: { updateMany: jest.fn() },
    compra: { create: jest.fn() },
    productoCarrito: { deleteMany: jest.fn() },
  };
  const prisma = {
    $transaction: (operacion: (transaccion: typeof tx) => Promise<unknown>) =>
      operacion(tx),
  } as unknown as PrismaService;
  const repository = new CompraPrismaRepository(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
    tx.carritoCompra.findUnique.mockResolvedValue({
      idCarrito: 3,
      idUsuario: 1,
      productosCarrito: [
        {
          idProductoCarrito: 4,
          idCarrito: 3,
          idProducto: 5,
          cantidad: 2,
          producto: { idProducto: 5, nombre: 'Juego', precio: 12.5, stock: 5 },
        },
      ],
    });
    tx.direccion.findFirst.mockResolvedValue({ idDireccion: 2 });
    tx.producto.updateMany.mockResolvedValue({ count: 1 });
    tx.compra.create.mockImplementation(({ data }) =>
      Promise.resolve({ idCompra: 6, ...data }),
    );
    tx.productoCarrito.deleteMany.mockResolvedValue({ count: 1 });
    tx.carritoCompra.update.mockResolvedValue({ idCarrito: 3, total: 0 });
  });

  it('creates the purchase, decrements stock, and empties the cart atomically', async () => {
    const compra = await repository.crearCompra(datos);

    expect(tx.producto.updateMany).toHaveBeenCalledWith({
      where: { idProducto: 5, stock: { gte: 2 } },
      data: { stock: { decrement: 2 } },
    });
    expect(tx.compra.create).toHaveBeenCalledWith({
      data: { ...datos, total: 25 },
    });
    expect(tx.productoCarrito.deleteMany).toHaveBeenCalledWith({
      where: { idCarrito: 3 },
    });
    expect(tx.carritoCompra.update).toHaveBeenCalledWith({
      where: { idCarrito: 3 },
      data: { total: 0 },
    });
    expect(compra.total).toBe(25);
  });

  it('rejects the purchase when stock changed before checkout', async () => {
    tx.producto.updateMany.mockResolvedValue({ count: 0 });

    await expect(repository.crearCompra(datos)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(tx.compra.create).not.toHaveBeenCalled();
    expect(tx.productoCarrito.deleteMany).not.toHaveBeenCalled();
  });
});
