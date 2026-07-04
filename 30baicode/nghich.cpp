#include <iostream>

using namespace std;

int main()
{
	int n,m;
	for (int i = 1; i<=10;i++)
	{
		for(int j = 1;j<=10;j++)
		if(i==j) cout << "X ";
		else if(i>j) cout <<"1 ";
		else cout << "0 ";
		cout << endl;
	}
	
}
 
