using Dapper;
using MediatR;
using StargateAPI.Business.Data;
using StargateAPI.Business.Dtos;
using StargateAPI.Controllers;

namespace StargateAPI.Business.Queries
{
    public class GetAstronautDutiesByName : IRequest<GetAstronautDutiesByNameResult>
    {
        public string Name { get; set; } = string.Empty;
    }

    public class GetAstronautDutiesByNameHandler(StargateContext context) : IRequestHandler<GetAstronautDutiesByName, GetAstronautDutiesByNameResult>
    {
        private readonly StargateContext _context = context;

        public async Task<GetAstronautDutiesByNameResult> Handle(GetAstronautDutiesByName request, CancellationToken cancellationToken)
        {
            // Guard Clause: Fail fast if input is invalid
            if (string.IsNullOrWhiteSpace(request?.Name)) return new GetAstronautDutiesByNameResult();

            // Batch Queries: Fetch both record sets in one round-trip
            const string sql = @"
                SELECT a.Id as PersonId, a.Name, b.CurrentRank, b.CurrentDutyTitle, b.CareerStartDate, b.CareerEndDate 
                FROM [Person] a 
                LEFT JOIN [AstronautDetail] b ON b.PersonId = a.Id 
                WHERE a.Name = @Name;

                SELECT * FROM [AstronautDuty] 
                WHERE PersonId IN (SELECT Id FROM [Person] WHERE Name = @Name)
                ORDER BY DutyStartDate DESC;";

            using var multi = await _context.Connection.QueryMultipleAsync(sql, new { request.Name });

            return new GetAstronautDutiesByNameResult
            {
                Person = await multi.ReadFirstOrDefaultAsync<PersonAstronaut>(),
                AstronautDuties = [.. await multi.ReadAsync<AstronautDuty>()]
            };
        }
    }

    public class GetAstronautDutiesByNameResult : BaseResponse
    {
        public PersonAstronaut? Person { get; set; }
        public List<AstronautDuty> AstronautDuties { get; set; } = [];
    }
}
