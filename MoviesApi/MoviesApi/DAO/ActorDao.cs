using Dapper;
using Microsoft.Data.SqlClient;
using MoviesApi.Models;

namespace ActorAPI.DAO
{
    public class ActorDao
    {
        private readonly string _connectionString;
        public ActorDao(string connectionString)
        {
            _connectionString = connectionString;
        }

        public List<Actor> GetActorsByMovieId(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT A.ActorId, ActorName
                FROM Actors A JOIN MovieActor MA ON A.ActorId = MA.ActorId
			                  JOIN Movies M ON M.MovieId = MA.MovieId
                WHERE M.MovieId = @MovieId";

                return conn.Query<Actor>(sql, new {MovieId = id}).AsList();
            }
        }
    }
}
