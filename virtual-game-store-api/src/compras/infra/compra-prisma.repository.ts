import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CompraRepository } from '../Entidades/compra.repository';
import { Compra } from '../Entidades/entidades';
import { CrearCompraDatos } from '../dto/crear-compra';
import { ActualizarCompraDto } from '../dto/editar-compra';

@Injectable()
export class CompraPrismaRepository implements CompraRepository {
  constructor(private readonly prisma: PrismaService) {}

  listar(): Promise<Compra[]> {
    return this.prisma.compra.findMany();
  }
  buscarPorId(idCompra: number): Promise<Compra | null> {
    return this.prisma.compra.findUnique({ where: { idCompra } });
  }
  crearCompra(datos: CrearCompraDatos): Promise<Compra> {
    return this.prisma.$transaction(async (tx) => {
      const carrito = await tx.carritoCompra.findUnique({
        where: { idCarrito: datos.idCarrito },
        include: { productosCarrito: { include: { producto: true } } },
      });
      if (!carrito) {
        throw new NotFoundException('No existe el carrito indicado.');
      }
      if (carrito.idUsuario !== datos.idUsuario) {
        throw new BadRequestException(
          'El carrito no pertenece al usuario indicado.',
        );
      }
      if (carrito.productosCarrito.length === 0) {
        throw new BadRequestException('No se puede comprar un carrito vacío.');
      }

      const direccion = await tx.direccion.findFirst({
        where: { idDireccion: datos.idDireccion, idUsuario: datos.idUsuario },
        select: { idDireccion: true },
      });
      if (!direccion) {
        throw new BadRequestException(
          'La dirección no pertenece al usuario indicado.',
        );
      }

      let total = 0;
      for (const linea of carrito.productosCarrito) {
        const producto = linea.producto;
        if (!producto || linea.cantidad < 1) {
          throw new BadRequestException(
            'El carrito contiene un producto no válido.',
          );
        }
        if (producto.stock < linea.cantidad) {
          throw new BadRequestException(
            `No hay suficiente stock de ${producto.nombre}. Disponibles: ${producto.stock}.`,
          );
        }

        const actualizado = await tx.producto.updateMany({
          where: {
            idProducto: producto.idProducto,
            stock: { gte: linea.cantidad },
          },
          data: { stock: { decrement: linea.cantidad } },
        });
        if (actualizado.count !== 1) {
          throw new BadRequestException(
            `No hay suficiente stock de ${producto.nombre}.`,
          );
        }
        total += producto.precio * linea.cantidad;
      }

      const compra = await tx.compra.create({
        data: { ...datos, total },
      });
      const lineasEliminadas = await tx.productoCarrito.deleteMany({
        where: { idCarrito: datos.idCarrito },
      });
      if (lineasEliminadas.count !== carrito.productosCarrito.length) {
        throw new BadRequestException(
          'El carrito cambió durante la compra. Vuelve a intentarlo.',
        );
      }
      await tx.carritoCompra.update({
        where: { idCarrito: datos.idCarrito },
        data: { total: 0 },
      });

      return compra;
    });
  }
  async actualizarCompra(
    idCompra: number,
    datos: ActualizarCompraDto,
  ): Promise<Compra | null> {
    const compra = await this.prisma.compra.findUnique({
      where: { idCompra },
    });
    if (!compra) {
      return null;
    }
    return this.prisma.compra.update({
      where: { idCompra },
      data: datos,
    });
  }
  async eliminarCompra(idCompra: number): Promise<boolean> {
    const compra = await this.prisma.compra.findUnique({
      where: { idCompra },
    });
    if (!compra) {
      return false;
    }

    await this.prisma.compra.delete({ where: { idCompra } });
    return true;
  }
}
