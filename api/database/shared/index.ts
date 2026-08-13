import { buildDataGridSQLiteConditions, type BuildConditionsParams } from "../../utils/devextreme/datagrid/service";
import type { DataGridQuery, DataGridResponse } from "../../utils/devextreme/datagrid/type";
import type { SuccessServiceResponse } from "../../utils/response/type";
import Responses from '../../utils/response';
import database from '../index'

interface GetAllParams {
    inputs: DataGridQuery
    select: string
    from: string
    buildConditions: BuildConditionsParams
};

export default {
    async getAll<T>({ inputs, select, from, buildConditions }: GetAllParams): Promise<SuccessServiceResponse<DataGridResponse<T>>> {
        try {
            let limit = "LIMIT " + inputs.take;
            let offset = "OFFSET " + inputs.skip;

            // console.log(inputs);

            const query: string[] = [ select, from ];
            let orderBy: string = "";
            let result;

            const { conditions, binds } = buildDataGridSQLiteConditions(buildConditions);

            query.push(...conditions);

            if (inputs.sort?.length) {
                const { selector, desc } = inputs.sort[0]!;
                orderBy = `ORDER BY ${ selector } ${ desc ? "DESC" : "ASC" }`;
                query.push(orderBy);
            }

            query.push(limit);
            query.push(offset);

            const prepare = database.prepare(query.join(" "));
            result = binds.length ? await prepare.bind(...binds).run() : await prepare.run();

            let countResult = { count: -1 };
            if(inputs.requireTotalCount) {
                const countQuery = ["SELECT COUNT(*) as count", from, ...conditions].join(" ");
                const prepareCount = database.prepare(countQuery);
                countResult = binds.length ? await prepareCount.bind(...binds).first() as { count: number } : await prepareCount.first() as { count: number };
            }

            // console.log(countResult);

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