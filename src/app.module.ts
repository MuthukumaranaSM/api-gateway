import {Module,MiddlewareConsumer,NestModule,RequestMethod,} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloGatewayDriver, ApolloGatewayDriverConfig } from '@nestjs/apollo';
import { IntrospectAndCompose } from '@apollo/gateway';
import { createProxyMiddleware } from 'http-proxy-middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRootAsync<ApolloGatewayDriverConfig>({
      driver: ApolloGatewayDriver,
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        gateway: {
          supergraphSdl: new IntrospectAndCompose({
            subgraphs: [
              {
                name: 'vehicles',
                url: `${configService.get('VEHICLE_SERVICE_URL')}/graphql`,
              },
              {
                name: 'records',
                url: `${configService.get('RECORD_SERVICE_URL')}/graphql`,
              },
            ],
          }),
        },
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AppModule implements NestModule {
  constructor(private configService: ConfigService) {}

  configure(consumer: MiddlewareConsumer) {
    // const vehicleServiceUrl = this.configService.get('VEHICLE_SERVICE_URL');

    // consumer
    //   .apply(
    //     createProxyMiddleware({
    //       target: vehicleServiceUrl,
    //       changeOrigin: true,
    //     }),
    //   )
    //   .forRoutes(
    //     { path: '/api/vehicles/import', method: RequestMethod.POST },
    //     { path: '/api/vehicles/export', method: RequestMethod.GET },
    //     {
    //       path: '/api/vehicles/export/download/:jobId',
    //       method: RequestMethod.GET,
    //     },
    //     { path: '/api/jobs/history', method: RequestMethod.GET },
    //   );
  }
}