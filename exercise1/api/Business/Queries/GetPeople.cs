using System.Data;
using Dapper;
using MediatR;
using StargateAPI.Business.Data;
using StargateAPI.Business.Dtos;
using StargateAPI.Controllers;

namespace StargateAPI.Business.Queries
{
    public class GetPeople : IRequest<GetPeopleResult>
    {

    }

    public class GetPeopleHandler(StargateContext context) : IRequestHandler<GetPeople, GetPeopleResult>
    {
        public readonly StargateContext _context = context;

        public async Task<GetPeopleResult> Handle(GetPeople request, CancellationToken cancellationToken)
        {
            const string sql = @"
                SELECT 
                    p.Id AS PersonId, 
                    p.Name, 
                    ad.CurrentRank, 
                    ad.CurrentDutyTitle, 
                    ad.CareerStartDate, 
                    ad.CareerEndDate
                FROM [Person] AS p
                LEFT JOIN [AstronautDetail] AS ad ON ad.PersonId = p.Id";

            // Dapper handles query execution and mapping
            var people = await _context.Connection.QueryAsync<PersonAstronaut>(
                sql,
                commandType: CommandType.Text
            );

            return new GetPeopleResult 
            { 
                People = [.. people]
            };
        }
    }

    public class GetPeopleResult : BaseResponse
    {
        public List<PersonAstronaut> People { get; set; } = [];

    }
}
