import { buildDataGridSQLiteConditions, type BuildConditionsParams } from "../../utils/devextreme/datagrid/service";
import type { DataGridQuery, DataGridResponse } from "../../utils/devextreme/datagrid/type";
import type { SuccessServiceResponse } from "../../utils/response/type";
import Responses from '../../utils/response';
import database from '../index'

type GetAllParams = {
  inputs: DataGridQuery
  select: string | string[]
  from:
    | string
    | {
        table: string
        alias?: string
        joins?: {
            table: string
            column: string
        }[]
      }
  columns: string[]
  columnsJoin?: Record<string, { searchText: string; values: string }>
  excludeColumnsFromSearchText?: string[];
}

export default {
    async getAll<T>({ inputs, select, from, columns, columnsJoin, excludeColumnsFromSearchText }: GetAllParams): Promise<SuccessServiceResponse<DataGridResponse<T>>> {
        try {
            let limit = "LIMIT " + inputs.take;
            let offset = "OFFSET " + inputs.skip;

            // console.log({ inputs });

            if (typeof select === 'string') select = [ select ];
            if (typeof from === 'object' && from.alias) select = select.map((s) => `${ (from as any).alias }.${ s }`);
            const buildSelect = ["SELECT", ...select];

            if (typeof from === 'string') from = { table: from };
            const buildFrom = ["FROM", from.table, from.alias || ""];
            if (!inputs.getRow) {
                const selectColumns: string[] = [];
                from.joins?.forEach(({ table, column }) => {
                    selectColumns.push(column);
                    buildFrom.push(table);
                });
                console.log(selectColumns)
                if (selectColumns.length > 0) {
                    buildSelect.push(",", selectColumns.join(", "));
                }
            };

            const query: string[] = [ buildSelect.join(" "), buildFrom.join(" ") ];
            let orderBy: string = "";
            let result;

            const buildDataGridSQLiteConditionsColumns = { ...(columnsJoin || {}) };

            columns?.forEach((column) => {
                const columnWithAlias = typeof from === 'object' && from.alias ? `${ from.alias }.${ column }` : column;
                buildDataGridSQLiteConditionsColumns[column] = { searchText: columnWithAlias, values: columnWithAlias }
            });

            const { conditions, binds } = buildDataGridSQLiteConditions({
                searchText: inputs.searchText,
                filters: inputs.filters,
                excludeColumnsFromSearchText,
                columns: buildDataGridSQLiteConditionsColumns
            });

            query.push(...conditions);

            if (inputs.sort?.length) {
                let { selector, desc } = inputs.sort[0]!;
                if (typeof from === 'object' && from.alias) selector = `${from.alias}.${selector}`;
                orderBy = `ORDER BY ${ selector } ${ desc ? "DESC" : "ASC" }`;
                query.push(orderBy);
            }

            query.push(limit);
            query.push(offset);

            console.log(query.join(" "));

            const prepare = database.prepare(query.join(" "));
            result = binds.length ? await prepare.bind(...binds).run() : await prepare.run();

            let countResult = { count: -1 };
            if(inputs.requireTotalCount) {
                const countQuery = ["SELECT COUNT(*) as count", buildFrom.join(" "), ...conditions].join(" ");
                const prepareCount = database.prepare(countQuery);
                countResult = binds.length ? await prepareCount.bind(...binds).first() as { count: number } : await prepareCount.first() as { count: number };
            }

            // console.log(countResult);

            if (columnsJoin) {
                result.results = result.results.map((item: any) => {
                    Object.keys(columnsJoin).forEach((key: string) => {
                        const [ table ] = key.split(".");
                        item[ table! ] = inputs.getRow ? null : JSON.parse(item[ table! ]);
                    });
                    return item;
                });
            }

            return Responses.service.handler.success({
                data: result.results,
                totalCount: countResult.count,
                summary: {},
                groupCount: -1
            } as DataGridResponse<T>)
        } catch (error) {
            if(Responses.schema.data.check(error)) throw error;
            throw Responses.service.handler.error(error);
        }
    }
}