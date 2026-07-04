#include <iostream>
#include <cstring>
using namespace std;

int main() {
    string n;
    cout << "Nhap W = ";
    getline(cin,n);
    cout << "W sau khi xoa cac chu so = ";
    for(int i = 0; i < n.size();i++)
    {
    	if(n[i] >= '0' && n[i] <= '9')
    	{
    		
		}
		else
		{
			cout << n[i];
		}
	}
    return 0;
}
